@critical @smoke @e2e @purchase
Feature: Outright Car Purchase
  As a customer
  I want to purchase a car with immediate payment
  So that I can own the vehicle outright

  Background:
    Given the car inventory is available
    And payment gateway is operational

  @happy-path @smoke
  Scenario: Successful outright purchase with credit card
    Given user "john.doe@example.com" is logged in
    And user has no pending purchases
    When user searches for "Toyota Camry 2023"
    And user selects the first car with VIN "1HGBH41JXMN109186"
    And user clicks "Buy Now"
    And user sees purchase summary with price "$25,000"
    And user enters payment details:
      | card_number      | 4242424242424242 |
      | expiry          | 12/25            |
      | cvv             | 123              |
      | billing_zip     | 90210            |
    And user confirms purchase
    Then payment is processed successfully
    And purchase confirmation is displayed with order number
    And car status is updated to "SOLD"
    And car is removed from available inventory
    And user receives order confirmation email within 2 minutes
    And admin is notified of new sale

  @validation
  Scenario Outline: Purchase validation for different payment methods
    Given user "jane.smith@example.com" is logged in
    When user attempts to purchase car "VIN-12345" with <payment_method>
    Then <outcome>

    Examples:
      | payment_method | outcome                                        |
      | credit_card    | purchase completes successfully                |
      | debit_card     | purchase completes successfully                |
      | expired_card   | error "Card has expired" is displayed          |
      | insufficient_funds | error "Insufficient funds" is displayed    |
      | invalid_cvv    | error "Invalid CVV" is displayed               |

  @negative
  Scenario: Prevent double purchase of same car
    Given user "alice@example.com" is logged in
    And car "VIN-98765" is available
    When user starts purchase for car "VIN-98765"
    And another user "bob@example.com" simultaneously starts purchase for "VIN-98765"
    And user "alice@example.com" completes payment first
    Then car is sold to "alice@example.com"
    And user "bob@example.com" sees "Car no longer available" error
    And no double charge occurs

  @performance
  Scenario: Purchase completes within acceptable time
    Given user "test@example.com" is logged in
    When user purchases car with payment processing
    Then entire purchase flow completes within 10 seconds
    And payment processing takes less than 3 seconds

  @rollback
  Scenario: Failed payment does not update inventory
    Given user "fail@example.com" is logged in
    And car "VIN-FAIL123" is available
    When user attempts purchase with payment that will fail
    Then payment fails with appropriate error
    And car "VIN-FAIL123" remains available
    And no order is created in system
    And no confirmation email is sent
