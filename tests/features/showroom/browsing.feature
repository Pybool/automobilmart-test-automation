@e2e @showroom @smoke
Feature: Vehicle Showroom Browsing
  As a customer
  I want to browse the vehicle showroom
  So that I can find a car that matches my needs

  Background:
    Given the application is running

  @smoke
  Scenario: Showroom page loads and displays vehicle listings
    Given I am on the showroom page
    Then the page should load without a 5xx error
    And the current URL should contain "show-room"

  @smoke
  Scenario: Showroom page has a visible page heading
    Given I am on the showroom page
    Then the page should contain at least one heading element

  @smoke
  Scenario: Showroom page renders without critical JavaScript errors
    Given I am on the showroom page
    Then no critical JavaScript errors should be present

  @navigation
  Scenario: Clicking a vehicle card navigates to vehicle detail page
    Given I am on the showroom page
    When I click the first vehicle listing link
    Then the current URL should contain "show-room/"

  @navigation
  Scenario: Vehicle detail page loads for a known slug
    When I navigate to "/show-room/test-slug"
    Then the page should load without a 5xx error

  @navigation
  Scenario: Vehicle detail page with nonexistent slug shows a graceful error
    When I navigate to "/show-room/vehicle-that-does-not-exist-at-all-zzz-999"
    Then the page body should not be empty
    And no critical JavaScript errors should be present

  @ui
  Scenario: Showroom page has interactive UI elements
    Given I am on the showroom page
    Then the page should contain at least one clickable element

  @ui
  Scenario: Showroom page does not display raw 404 or error text
    Given I am on the showroom page
    Then the page should not contain the text "Page Not Found"
    And the page should not contain the text "Cannot GET"

  @filter @wip
  Scenario: User filters vehicles by make
    Given I am on the showroom page
    When I select make filter "Toyota"
    Then the listed vehicles should only show "Toyota" cars

  @filter @wip
  Scenario: User filters vehicles by price range
    Given I am on the showroom page
    When I set minimum price to "5000000"
    And I set maximum price to "30000000"
    Then all visible vehicles should be within the price range

  @search @wip
  Scenario: User searches for a vehicle by model name
    Given I am on the showroom page
    When I type "Supra" into the search box
    Then the results should include at least one vehicle matching "Supra"

  @pagination @wip
  Scenario: Showroom pagination navigates to next page
    Given I am on the showroom page
    And there are more vehicles than fit on one page
    When I click the next page button
    Then I should see the next set of vehicles
    And the page indicator should update
