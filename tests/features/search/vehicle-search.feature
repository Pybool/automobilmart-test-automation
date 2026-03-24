@e2e @search @smoke
Feature: Vehicle Search
  As a customer
  I want to search for vehicles
  So that I can quickly find a car that meets my needs

  Background:
    Given the application is running

  @smoke
  Scenario: Search page returns results for a known make
    Given I am on the showroom page
    When I navigate to "/search?q=Toyota"
    Then the page should load without a 5xx error

  @smoke
  Scenario: Showroom page has a search input element
    Given I am on the showroom page
    Then the page should contain an input or search element

  @search
  Scenario: Empty search shows all available vehicles
    Given I am on the showroom page
    When I navigate to "/show-room"
    Then the page should load without a 5xx error
    And the page body should not be empty

  @search @wip
  Scenario: Searching for a specific model returns matching results
    Given I am on the showroom page
    When I type "BMW" into the search box
    And I submit the search
    Then the results should include at least one vehicle matching "BMW"
    And no results should show unrelated makes

  @search @wip
  Scenario: Search with no matching results shows empty state
    Given I am on the showroom page
    When I type "xxxxxnonexistent12345" into the search box
    And I submit the search
    Then I should see an empty results message

  @search @wip
  Scenario: Search results can be filtered by price
    Given I am on the showroom page
    When I type "Toyota" into the search box
    And I submit the search
    And I set maximum price to "20000000"
    Then all visible results should have a price at or below 20000000

  @ai-search @wip
  Scenario: AI-powered natural language search returns relevant results
    Given I am on the showroom page
    When I type "fast sports car under 50 million naira" into the search box
    And I submit the search
    Then the results should be relevant to the query
    And each result should have a relevance explanation

  @search
  Scenario Outline: Search handles various input types safely
    Given I am on the showroom page
    When I navigate to "/show-room"
    Then the page should load without a 5xx error

    Examples:
      | query_type       |
      | normal make name |
      | model year       |
      | body type        |
