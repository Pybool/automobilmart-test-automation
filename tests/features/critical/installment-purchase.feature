@critical @e2e @installment @kyc
Feature: Installment Purchase with KYC
  As a customer
  I want to purchase a car through installment payments
  So that I can afford a car without paying the full amount upfront

  Background:
    Given installment feature is enabled
    And KYC service is operational

  @happy-path
  Scenario: Complete installment purchase flow with KYC approval
    Given user "installment.user@example.com" is registered
    And user has no previous installment plans
    When user logs in
    And user selects car priced at "$30,000"
    And user chooses "12-month installment plan"
    Then installment calculator shows:
      | Down Payment        | $6,000   |
      | Monthly Payment     | $2,100   |
      | Interest Rate       | 5.5%     |
      | Total Amount        | $31,200  |
    When user accepts installment terms
    And user proceeds to KYC verification
    And user uploads required documents:
      | document_type     | file                    |
      | government_id     | valid_id.pdf            |
      | bank_statement    | bank_statement_3mo.pdf  |
      | proof_of_income   | payslip.pdf             |
    And user submits KYC application
    Then KYC application status is "PENDING_REVIEW"
    And user receives "KYC submitted" notification
    When admin reviews KYC documents
    And admin approves KYC with verification code "KYC-APPROVED-12345"
    Then user receives "KYC approved" notification
    And user can proceed with first payment
    When user makes down payment of "$6,000"
    Then car is reserved for user
    And installment schedule is generated
    And user can view payment schedule
    And admin can track installment progress

  @kyc-rejection
  Scenario: KYC rejection prevents installment purchase
    Given user "rejected.user@example.com" is logged in
    When user selects installment plan
    And user uploads invalid KYC documents
    And admin reviews and rejects KYC with reason "Insufficient income proof"
    Then user receives rejection notification
    And user cannot proceed with installment purchase
    And user is offered option to resubmit documents
    And car returns to available inventory

  @validation
  Scenario Outline: Installment eligibility validation
    Given user "<email>" with credit score <credit_score>
    When user attempts <duration> month installment for car priced at <car_price>
    Then <outcome>

    Examples:
      | email              | credit_score | duration | car_price | outcome                                    |
      | good@example.com   | 750          | 12       | $25,000   | eligible for installment                   |
      | poor@example.com   | 500          | 12       | $25,000   | not eligible - low credit score            |
      | highincome@ex.com  | 700          | 24       | $50,000   | eligible with higher down payment required |
      | noincome@ex.com    | 600          | 12       | $20,000   | not eligible - insufficient income         |

  @payment-tracking
  Scenario: User tracks installment payments
    Given user "paying.user@example.com" has active installment plan
    And 3 payments have been made out of 12
    When user views payment dashboard
    Then user sees:
      | Paid           | 3/12 payments   |
      | Amount Paid    | $6,300          |
      | Remaining      | $18,900         |
      | Next Due Date  | 2024-02-15      |
    And user can download payment receipt for each transaction

  @late-payment
  Scenario: Late payment triggers notifications
    Given user "late.user@example.com" has installment plan
    And payment due date is "2024-01-15"
    When current date is "2024-01-20"
    And payment has not been received
    Then system sends late payment reminder
    And late fee of "$50" is applied
    And grace period of 5 days remains before penalty

  @early-settlement
  Scenario: User settles installment plan early
    Given user "earlysettle@example.com" has 8 remaining payments
    When user chooses "Settle Full Amount"
    Then system calculates early settlement amount with discount
    And user can pay remaining balance in one transaction
    And car ownership transfers immediately upon payment
