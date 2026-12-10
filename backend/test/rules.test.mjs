import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp,
  runTransaction, setDoc, setLogLevel, Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage';

const projectId = 'demo-clearout';
// Denied writes below are intentional assertions; keep runner output readable.
setLogLevel('silent');
const listingID = '12345678-1234-1234-1234-123456789ABC';
let environment;
const user = (id, verified = true) => environment.authenticatedContext(id, { email_verified: verified });
const db = id => user(id).firestore();
const listingRef = store => doc(store, 'listings', listingID);
const pickupRef = store => doc(store, 'pickups', listingID);
const photoRef = context => ref(context.storage(), `listingPhotos/seller/${listingID}.jpg`);
const future = (minutes = 60) => Timestamp.fromMillis(Date.now() + minutes * 60_000);
const listing = (overrides = {}) => ({
  title: 'Cordless drill', category: 'Tools', condition: 'Good', priceCents: 4500,
  sellerID: 'seller', photoPath: '', createdAt: serverTimestamp(), status: 'available',
  pickupStart: future(60), pickupEnd: future(180), ...overrides,
});
const pickup = (buyerID = 'buyer', overrides = {}) => ({
  listingID, listingTitle: 'Cordless drill', sellerID: 'seller', buyerID,
  startsAt: future(90), endsAt: future(120), status: 'confirmed', ...overrides,
});
const makePickup = async (buyerID = 'buyer', overrides = {}) => {
  const data = pickup(buyerID, overrides);
  // Use exactly 30 minutes even when milliseconds advance while constructing.
  if (!overrides.endsAt) data.endsAt = Timestamp.fromMillis(data.startsAt.toMillis() + 30 * 60_000);
  const store = db(buyerID);
  const batch = writeBatch(store);
  batch.set(pickupRef(store), data);
  batch.update(listingRef(store), { status: 'reserved' });
  return batch.commit();
};
const makeListing = () => setDoc(listingRef(db('seller')), listing());
const thread = (buyerID = 'buyer', overrides = {}) => ({
  listingID, listingTitle: 'Cordless drill', sellerID: 'seller', buyerID,
  participants: ['seller', buyerID], createdAt: serverTimestamp(), ...overrides,
});
const threadRef = (store, buyerID = 'buyer') => doc(store, 'threads', `${listingID}_${buyerID}`);

before(async () => {
  environment = await initializeTestEnvironment({
    projectId,
    firestore: { rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8') },
    storage: { rules: await readFile(new URL('../storage.rules', import.meta.url), 'utf8') },
  });
});
beforeEach(async () => {
  await environment.clearFirestore();
  await environment.clearStorage();
});
after(async () => environment?.cleanup());

test('verified owner publishes; signed-in available query works; guests cannot read or write', async () => {
  await assertSucceeds(makeListing());
  const result = await assertSucceeds(getDocs(query(collection(db('buyer'), 'listings'), where('status', '==', 'available'))));
  assert.equal(result.size, 1);
  const guest = environment.unauthenticatedContext().firestore();
  await assertFails(getDoc(listingRef(guest)));
  await assertFails(getDocs(collection(guest, 'listings')));
  await assertFails(setDoc(listingRef(guest), listing()));
});

test('native create transactions can read missing IDs and then publish/open a thread', async () => {
  const seller = db('seller');
  await assertSucceeds(runTransaction(seller, async transaction => {
    const existing = await transaction.get(listingRef(seller));
    assert.equal(existing.exists(), false);
    transaction.set(listingRef(seller), listing());
  }));
  const buyer = db('buyer');
  await assertSucceeds(runTransaction(buyer, async transaction => {
    const existing = await transaction.get(threadRef(buyer));
    assert.equal(existing.exists(), false);
    transaction.set(threadRef(buyer), thread());
  }));
});

test('unverified accounts and spoofed owners cannot publish', async () => {
  await assertFails(setDoc(listingRef(user('seller', false).firestore()), listing()));
  await assertFails(setDoc(listingRef(db('attacker')), listing()));
});

test('single-letter s is valid content and whitespace-only content is rejected', async () => {
  const seller = db('seller');
  for (const title of [' ', '\t', '\n', '\t \n']) {
    await assertFails(setDoc(listingRef(seller), listing({ title })));
  }
  await assertSucceeds(setDoc(listingRef(seller), listing({ title: 's' })));
  const buyer = db('buyer');
  await setDoc(threadRef(buyer), thread('buyer', { listingTitle: 's' }));
  const message = () => doc(collection(threadRef(buyer), 'messages'));
  for (const body of [' ', '\t', '\n', '\t \n']) {
    await assertFails(setDoc(message(), { body, senderID: 'buyer', createdAt: serverTimestamp() }));
  }
  await assertSucceeds(setDoc(message(), { body: 's', senderID: 'buyer', createdAt: serverTimestamp() }));
  await assertFails(setDoc(message(), { body: '\n\t', senderID: 'buyer', createdAt: serverTimestamp() }));
  await assertSucceeds(setDoc(message(), { body: 'First line\nSecond line', senderID: 'buyer', createdAt: serverTimestamp() }));
});

test('strict create schema rejects missing fields, wrong types, overflow, paths and timestamps', async () => {
  const bad = [
    { title: '' }, { title: ' '.repeat(5) }, { title: 'x'.repeat(81) },
    { priceCents: -1 }, { priceCents: 100000001 }, { priceCents: 12.5 },
    { category: 'Unknown' }, { condition: 12 }, { status: 'reserved' },
    { photoPath: `listingPhotos/other/${listingID}.jpg` }, { extraData: true },
    { createdAt: Timestamp.fromMillis(1) }, { pickupStart: 'tomorrow' },
    { pickupStart: future(-60) }, { pickupStart: future(91 * 24 * 60) },
    { pickupEnd: future(8 * 24 * 60) },
  ];
  for (const change of bad) await assertFails(setDoc(listingRef(db('seller')), listing(change)));
  const missing = listing();
  delete missing.title;
  await assertFails(setDoc(listingRef(db('seller')), missing));
});

test('listing ownership, fields, creation time and arbitrary status edits remain immutable', async () => {
  await makeListing();
  for (const id of ['seller', 'attacker']) {
    for (const update of [{ sellerID: 'attacker' }, { title: 'x'.repeat(5000) }, { createdAt: serverTimestamp() }, { status: 'reserved' }, { isAdmin: true }]) {
      await assertFails(updateDoc(listingRef(db(id)), update));
    }
    await assertFails(deleteDoc(listingRef(db(id))));
  }
});

test('atomic reservation succeeds and private pickup is visible only to its buyer and seller', async () => {
  await makeListing();
  await assertSucceeds(makePickup());
  assert.equal((await getDoc(listingRef(db('seller')))).data().status, 'reserved');
  await assertSucceeds(getDoc(pickupRef(db('buyer'))));
  await assertSucceeds(getDoc(pickupRef(db('seller'))));
  await assertSucceeds(getDocs(query(collection(db('buyer'), 'pickups'), where('buyerID', '==', 'buyer'))));
  await assertSucceeds(getDocs(query(collection(db('seller'), 'pickups'), where('sellerID', '==', 'seller'))));
  await assertFails(getDoc(pickupRef(db('attacker'))));
  await assertFails(getDocs(collection(db('attacker'), 'pickups')));
  await assertFails(getDoc(listingRef(db('attacker'))));
});

test('native reservation transaction can read listing and atomically reserve without reading private pickup', async () => {
  await makeListing();
  const buyer = db('buyer');
  await assertSucceeds(runTransaction(buyer, async transaction => {
    const current = await transaction.get(listingRef(buyer));
    assert.equal(current.data().status, 'available');
    const data = pickup();
    data.endsAt = Timestamp.fromMillis(data.startsAt.toMillis() + 30 * 60_000);
    transaction.set(pickupRef(buyer), data);
    transaction.update(listingRef(buyer), { status: 'reserved' });
  }));
});

test('unverified accounts cannot reserve or message; undeclared private profiles deny all access', async () => {
  await makeListing();
  const pending = user('buyer', false).firestore();
  const batch = writeBatch(pending);
  const data = pickup();
  data.endsAt = Timestamp.fromMillis(data.startsAt.toMillis() + 30 * 60_000);
  batch.set(pickupRef(pending), data);
  batch.update(listingRef(pending), { status: 'reserved' });
  await assertFails(batch.commit());
  await setDoc(threadRef(db('buyer')), thread());
  await assertFails(setDoc(doc(collection(threadRef(pending), 'messages')), {
    body: 'Hello', senderID: 'buyer', createdAt: serverTimestamp(),
  }));
  await assertFails(setDoc(doc(db('buyer'), 'users', 'buyer'), { email: 'test@example.invalid', isAdmin: true }));
  await assertFails(getDoc(doc(db('seller'), 'users', 'buyer')));
});

test('reservation requires both writes, correct identities, valid seller window and future 30-minute time', async () => {
  await makeListing();
  await assertFails(setDoc(pickupRef(db('buyer')), pickup()));
  await assertFails(makePickup('seller'));
  await assertFails(makePickup('buyer', { sellerID: 'attacker' }));
  await assertFails(makePickup('buyer', { buyerID: 'other' }));
  await assertFails(makePickup('buyer', { listingTitle: 'Spoof' }));
  await assertFails(makePickup('buyer', { startsAt: future(10) }));
  await assertFails(makePickup('buyer', { startsAt: future(-60) }));
  await assertFails(makePickup('buyer', { startsAt: future(170) }));
  await assertFails(makePickup('buyer', { endsAt: future(150) }));
  await assertFails(makePickup('buyer', { status: 'cancelled' }));
});

test('concurrent buyers cannot reserve the same listing twice', async () => {
  await makeListing();
  const results = await Promise.allSettled([makePickup('buyer'), makePickup('otherBuyer')]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(results.filter(result => result.status === 'rejected').length, 1);
  const current = (await getDoc(pickupRef(db('seller')))).data();
  assert.ok(['buyer', 'otherBuyer'].includes(current.buyerID));
});

test('participant cancellation requires atomic release; cancelled listing can be reserved again', async () => {
  await makeListing();
  await makePickup();
  await assertFails(updateDoc(pickupRef(db('buyer')), { status: 'cancelled' }));
  const attacker = db('attacker');
  const bad = writeBatch(attacker);
  bad.update(pickupRef(attacker), { status: 'cancelled' });
  bad.update(listingRef(attacker), { status: 'available' });
  await assertFails(bad.commit());
  const seller = db('seller');
  const cancel = writeBatch(seller);
  cancel.update(pickupRef(seller), { status: 'cancelled' });
  cancel.update(listingRef(seller), { status: 'available' });
  await assertSucceeds(cancel.commit());
  await assertSucceeds(makePickup('otherBuyer'));
  await assertFails(getDoc(pickupRef(db('buyer'))));
});

test('threads require exact participants and real listing ownership; immutable after creation', async () => {
  await makeListing();
  const buyer = db('buyer');
  await assertFails(setDoc(threadRef(buyer), thread('buyer', { participants: ['seller', 'buyer', 'attacker'] })));
  await assertFails(setDoc(threadRef(buyer), thread('buyer', { sellerID: 'other', participants: ['other', 'buyer'] })));
  await assertFails(setDoc(threadRef(buyer), thread('buyer', { listingTitle: 'Spoof' })));
  await assertSucceeds(setDoc(threadRef(buyer), thread()));
  await assertSucceeds(getDoc(threadRef(db('seller'))));
  await assertSucceeds(getDocs(query(collection(buyer, 'threads'), where('participants', 'array-contains', 'buyer'))));
  await assertFails(getDoc(threadRef(db('attacker'))));
  await assertFails(updateDoc(threadRef(buyer), { participants: ['seller', 'buyer', 'attacker'] }));
  await assertFails(deleteDoc(threadRef(buyer)));
});

test('reserved buyer can open a new seller thread and message; outsiders cannot create a thread', async () => {
  await makeListing();
  await makePickup();
  const buyer = db('buyer');
  const attacker = db('attacker');
  await assertFails(getDoc(listingRef(attacker)));
  await assertFails(setDoc(threadRef(attacker, 'attacker'), thread('attacker')));
  await assertSucceeds(runTransaction(buyer, async transaction => {
    const existing = await transaction.get(threadRef(buyer));
    assert.equal(existing.exists(), false);
    const reserved = await transaction.get(listingRef(buyer));
    assert.equal(reserved.data().status, 'reserved');
    transaction.set(threadRef(buyer), thread());
  }));
  await assertSucceeds(setDoc(doc(collection(threadRef(buyer), 'messages')), {
    body: 'I reserved the pickup. See you then!', senderID: 'buyer', createdAt: serverTimestamp(),
  }));
  const seller = db('seller');
  const received = await assertSucceeds(getDocs(collection(threadRef(seller), 'messages')));
  assert.equal(received.size, 1);
  await assertSucceeds(setDoc(doc(collection(threadRef(seller), 'messages')), {
    body: 'See you then.', senderID: 'seller', createdAt: serverTimestamp(),
  }));
  await assertFails(getDocs(collection(threadRef(attacker), 'messages')));
});

test('messages are participant-only, bounded, nonempty, timestamped and immutable', async () => {
  await makeListing();
  const buyer = db('buyer');
  await setDoc(threadRef(buyer), thread());
  const message = store => doc(collection(threadRef(store), 'messages'));
  const data = { body: 'Does it work?', senderID: 'buyer', createdAt: serverTimestamp() };
  const sent = message(buyer);
  await assertSucceeds(setDoc(sent, data));
  await assertSucceeds(getDocs(collection(threadRef(db('seller')), 'messages')));
  await assertFails(getDocs(collection(threadRef(db('attacker')), 'messages')));
  await assertFails(setDoc(message(db('attacker')), { ...data, senderID: 'attacker' }));
  for (const change of [{ senderID: 'seller' }, { body: '' }, { body: '   ' }, { body: 'x'.repeat(2001) }, { createdAt: Timestamp.fromMillis(1) }, { extra: true }]) {
    await assertFails(setDoc(message(buyer), { ...data, ...change }));
  }
  await assertFails(updateDoc(sent, { body: 'edited' }));
  await assertFails(deleteDoc(sent));
  const orphan = doc(buyer, 'threads', 'missing', 'messages', 'message');
  await assertFails(setDoc(orphan, data));
});

test('storage accepts owner JPEG before publish; guests, spoofing, oversize and wrong types denied', async () => {
  const owner = user('seller');
  const bytes = new Uint8Array([255,216,255,217]);
  await assertSucceeds(uploadBytes(photoRef(owner), bytes, { contentType: 'image/jpeg' }));
  await assertSucceeds(getBytes(photoRef(owner)));
  await assertFails(getBytes(photoRef(environment.unauthenticatedContext())));
  await assertFails(getBytes(photoRef(user('buyer'))));
  await assertFails(uploadBytes(photoRef(user('attacker')), bytes, { contentType: 'image/jpeg' }));
  await assertFails(uploadBytes(photoRef(user('seller', false)), bytes, { contentType: 'image/jpeg' }));
  await assertFails(uploadBytes(photoRef(owner), bytes, { contentType: 'text/plain' }));
  await assertFails(uploadBytes(photoRef(owner), new Uint8Array(1500001), { contentType: 'image/jpeg' }));
  await assertSucceeds(deleteObject(photoRef(owner)));
});

test('published photos readable to signed-in buyers; owner cannot replace/delete linked photo', async () => {
  const owner = user('seller');
  const bytes = new Uint8Array([255,216,255,217]);
  await uploadBytes(photoRef(owner), bytes, { contentType: 'image/jpeg' });
  await setDoc(listingRef(db('seller')), listing({ photoPath: `listingPhotos/seller/${listingID}.jpg` }));
  await assertSucceeds(getBytes(photoRef(user('buyer'))));
  await assertFails(uploadBytes(photoRef(owner), bytes, { contentType: 'image/jpeg' }));
  await assertFails(deleteObject(photoRef(owner)));
  await makePickup();
  await assertSucceeds(getBytes(photoRef(user('buyer'))));
  await assertFails(getBytes(photoRef(user('attacker'))));
});
