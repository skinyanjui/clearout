import XCTest

final class DraftFlowTests: XCTestCase {
    @MainActor
    func testDraftValidationPersistenceEditingAndDeletion() throws {
        let title = "CI drill " + UUID().uuidString.prefix(8)
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        app.tabBars.buttons["Sell"].tap()
        let create = app.buttons["Create a listing draft"]
        XCTAssertTrue(create.waitForExistence(timeout: 10))
        create.tap()
        let name = app.textFields["draft.name"]
        XCTAssertTrue(name.waitForExistence(timeout: 5))
        let retail = app.textFields["draft.retail"]
        name.tap()
        name.typeText(title)
        retail.tap()
        retail.typeText("0")
        app.swipeUp()
        let save = app.buttons["draft.save"]
        XCTAssertTrue(save.waitForExistence(timeout: 5))
        XCTAssertFalse(save.isEnabled, "Zero retail price must not save")
        app.swipeDown()
        retail.tap()
        retail.typeText(XCUIKeyboardKey.delete.rawValue + "100")
        app.swipeUp()
        XCTAssertTrue(save.isEnabled)
        let editor = XCTAttachment(screenshot: app.screenshot())
        editor.name = "actual-simulator-draft-editor"
        editor.lifetime = .keepAlways
        add(editor)
        save.tap()
        XCTAssertTrue(app.staticTexts[title].waitForExistence(timeout: 5))

        app.terminate()
        app.launch()
        app.tabBars.buttons["Sell"].tap()
        let saved = app.staticTexts[title]
        XCTAssertTrue(saved.waitForExistence(timeout: 10), "Draft survives process relaunch")
        saved.tap()
        XCTAssertTrue(name.waitForExistence(timeout: 5))
        name.tap()
        name.typeText(" edited")
        app.swipeUp()
        save.tap()
        let edited = app.staticTexts[title + " edited"]
        XCTAssertTrue(edited.waitForExistence(timeout: 5))
        edited.swipeLeft()
        app.buttons["Delete"].tap()
        XCTAssertFalse(edited.waitForExistence(timeout: 2))
        app.terminate()
        app.launch()
        app.tabBars.buttons["Sell"].tap()
        XCTAssertTrue(create.waitForExistence(timeout: 10))
        XCTAssertFalse(app.staticTexts[title + " edited"].exists)
    }
}
