@critical @admin @installment @approval
Feature: Admin Installment Approval
  As an admin
  I want to review and approve installment requests
  So that eligible customers can purchase via payment plans

  Background:
    Given admin "approver@carpurchase.com" is logged in
    And admin has installment approval permissions

  @happy-path
  Scenario: Admin approves installment request
    Given pending installment request exists:
      | user_email      | customer@example.com |
      | car_vin         | VIN-INST-001         |
      | requested_plan  | 12 months            |
      | down_payment    | $6,000               |
      | kyc_status      | VERIFIED             |
    When admin views request details
    And admin reviews uploaded KYC documents
    And admin verifies income proof
    And admin checks credit score: 720
    And admin approves request with note "Income verified, good credit"
    Then request status changes to "APPROVED"
    And customer receives approval notification
    And customer can proceed with down payment
    And car is reserved for customer

  @rejection
  Scenario: Admin rejects installment request with reason
    Given pending installment request for "lowcredit@example.com"
    When admin reviews KYC
    And credit score is 480
    And admin rejects request with reason "Credit score below minimum threshold"
    Then request status changes to "REJECTED"
    And customer receives rejection notification with reason
    And car returns to available inventory
    And customer can reapply after 30 days

  @bulk-approval
  Scenario: Admin bulk approves multiple requests
    Given 10 pending requests with valid KYC
    When admin selects all 10 requests
    And admin clicks "Bulk Approve"
    Then all 10 requests are approved
    And customers receive individual notifications
    And admin action is logged

  @conditional-approval
  Scenario: Admin approves with conditions
    Given pending request for "conditional@example.com"
    When admin reviews application
    And requests additional document "Updated bank statement"
    Then request status is "PENDING_ADDITIONAL_DOCS"
    And customer is notified to upload additional document
    When customer uploads requested document
    Then request returns to admin queue for final approval
