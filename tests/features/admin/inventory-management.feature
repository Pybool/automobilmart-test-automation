@critical @admin @e2e @inventory
Feature: Admin Inventory Management
  As an admin
  I want to manage car inventory
  So that customers can browse and purchase available vehicles

  Background:
    Given admin "admin@carpurchase.com" is logged in
    And admin has inventory management permissions

  @happy-path
  Scenario: Admin adds new car to inventory
    Given admin is on "Add Car" page
    When admin enters car details:
      | make        | Toyota         |
      | model       | Camry          |
      | year        | 2024           |
      | vin         | 5YFBURHE5HP123456 |
      | price       | 28000          |
      | mileage     | 0              |
      | condition   | New            |
      | color       | Silver         |
    And admin uploads 5 high-quality images
    And admin adds description "Brand new 2024 Toyota Camry with latest features"
    And admin sets stock quantity to 3
    And admin publishes listing
    Then car appears in public inventory
    And search index is updated within 1 minute
    And car is visible in customer search results

  @validation
  Scenario: Duplicate VIN prevents car addition
    Given car with VIN "DUPLICATE123" already exists
    When admin attempts to add another car with VIN "DUPLICATE123"
    Then error "VIN already exists in inventory" is displayed
    And car is not added to database

  @bulk-upload
  Scenario: Admin imports multiple cars via CSV
    Given admin has CSV file with 100 car records
    When admin uploads CSV to bulk import
    Then system validates all records
    And admin sees validation summary:
      | Valid Records      | 95  |
      | Invalid Records    | 5   |
      | Duplicate VINs     | 3   |
    And admin can review and fix invalid records
    And admin confirms import
    Then 95 cars are added to inventory
    And import log is generated

  @archiving
  Scenario: Admin archives sold car
    Given car "VIN-SOLD123" has been sold
    When admin selects car and clicks "Archive"
    Then car is removed from public listings
    And car status is updated to "ARCHIVED"
    And car data is retained for records
    And search index is updated

  @pricing
  Scenario: Admin updates car pricing
    Given car "VIN-PRICE123" is listed at "$25,000"
    When admin changes price to "$23,500"
    And admin applies "$1,500 discount"
    Then updated price "$23,500" is reflected immediately
    And price history is logged
    And customers see updated pricing
