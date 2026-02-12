@critical @e2e @ai @search
Feature: AI-Powered Vehicle Search
  As a customer
  I want to search for cars using natural language
  So that I can find vehicles that match my preferences easily

  Background:
    Given AI search service is operational
    And vector embeddings are up-to-date
    And car inventory contains at least 50 vehicles

  @happy-path
  Scenario: Natural language search returns relevant results
    Given user is on homepage
    When user enters search query "fuel-efficient sedan under $20k for daily commute"
    Then AI processes query and extracts:
      | vehicle_type   | sedan           |
      | price_range    | < $20,000       |
      | fuel_economy   | high            |
      | use_case       | daily commute   |
    And search returns top 10 most relevant cars
    And results are ranked by relevance score
    And each result shows relevance explanation
    And all results match extracted criteria

  @fallback
  Scenario: AI search fallback to traditional search on failure
    Given user is on search page
    When user enters "luxury SUV with leather seats"
    And AI service is temporarily unavailable
    Then system automatically falls back to keyword search
    And user sees banner "AI search temporarily unavailable, showing keyword results"
    And results are still displayed
    And error is logged for monitoring

  @accuracy
  Scenario Outline: AI search accuracy for different queries
    Given user searches for "<query>"
    Then top 3 results should match <expected_type>
    And at least 80% of results are relevant

    Examples:
      | query                                      | expected_type       |
      | family car with good safety ratings        | SUV or Minivan      |
      | sporty convertible for weekend drives      | Convertible/Coupe   |
      | eco-friendly car with low emissions        | Hybrid or Electric  |
      | budget-friendly car for first-time buyer   | Compact/Economy     |
      | truck for hauling construction materials   | Pickup Truck        |

  @multilingual
  Scenario: AI search handles multiple languages
    Given user is on Spanish language version
    When user searches "coche económico para estudiantes"
    Then AI correctly interprets Spanish query
    And returns relevant economy cars
    And results are displayed in Spanish

  @context-awareness
  Scenario: Search refines results based on user preferences
    Given user "preference.user@example.com" previously viewed electric cars
    When user searches "affordable car"
    Then AI prioritizes electric/hybrid vehicles in results
    And results reflect user's browsing history

  @performance
  Scenario: AI search response time is acceptable
    Given user enters search query
    When AI processes the query
    Then results are displayed within 2 seconds
    And fallback activates within 3 seconds if AI fails

  @empty-results
  Scenario: Graceful handling when no results match
    Given user searches "flying car with jetpack"
    When AI finds no matching vehicles
    Then user sees "No vehicles match your search" message
    And system suggests similar searches
    And user can broaden search criteria
