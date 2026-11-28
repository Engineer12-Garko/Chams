# User stories

Stories use the actors in the SRS. Acceptance is Given / When / Then. Requirement ids point at `docs/SRS.md`.

## Farmer

### US-01 Choose to join as a farmer

As a farmer, I want to start from a clear welcome screen, so I know Charms is for me.

**FR-01, FR-02**

- Given I am on welcome, when I read the page, then I see “Fresh from the farm,”, “straight to your shop.”, and “Verified farmers and trusted buyers in one place.”
- Given I am on welcome, when I choose “I am a farmer”, then account creation opens with Farmer selected.

### US-02 Create an account with my phone

As a farmer, I want to register with my phone number, so I do not need an email to start.

**FR-03, FR-04, FR-27**

- Given I am creating an account, when I leave the phone empty and submit, then I see an error on the phone field and stay on the page.
- Given a valid phone, matching passwords of at least 8 characters, and the terms checked, when I press “Send code”, then I land on phone verification and the screen names my number.

### US-03 Verify my phone

As a farmer, I want to type the 6-digit code, so my number is confirmed before I share farm details.

**FR-07, FR-08, FR-09**

- Given the verify screen, when it loads, then the resend timer reads 0:45 and Resend is not available.
- Given I enter `123456`, when I press “Verify and continue”, then I arrive at farmer details.
- Given I enter fewer than 6 digits, when I submit, then I see an error and stay.
- Given I press “Wrong number?”, when the navigation finishes, then I am back on account creation.

### US-04 Describe my farm

As a farmer, I want to record who I am, where my farm is, and what I grow, so buyers see a real profile.

**FR-10, FR-11, FR-12**

- Given farmer details, when I submit an empty form, then each required field explains what is missing.
- Given I leave farm address empty and submit, then I see an error on the address field and stay on the page.
- Given I write more than 300 characters in “About your farm”, when I leave the field, then the extra characters are not accepted.
- Given I select Tomatoes and Pepper and fill the required fields, when I press Continue, then document upload opens.

### US-05 Send documents for review

As a farmer, I want to attach proof of identity and land, so a reviewer can approve my farm.

**FR-13, FR-14, FR-15, FR-16, FR-17**

- Given document upload, when I submit with nothing attached, then I am told which required documents are missing.
- Given I choose a 6 MB PDF, when the file is read, then it is rejected and the row stays empty.
- Given the three required documents and one photo, when I press “Submit for review”, then I see “Documents submitted”, the timeline, and “This usually takes 1 to 2 working days.”

### US-06 Preview the profile buyers will see

As a farmer, I want to preview my profile after submitting, so I know what buyers will read.

**FR-17, FR-18**

- Given the submitted screen, when I press “Preview my profile”, then I see my name, farm, produce, and a status that is not yet “Verified farmer”.
- Given that profile, when the reviewer later approves me, then the pill reads “Verified farmer”.

### US-07 Return home while I wait

As a farmer, I want a home screen during review, so I can see status without re-entering details.

**FR-24, FR-28**

- Given I submitted documents, when I press “Back to home” and reload, then my status is still “Review in progress”.

## Buyer

### US-08 Join as a buyer

As a buyer, I want to say what kind of buyer I am and which products I want, so recommendations are relevant.

**FR-02, FR-20, FR-21**

- Given account creation, when I select Buyer and finish verification, then buyer details opens.
- Given I pick Retail shop, Tomatoes, and Eggs, and I fill the required fields, when I press “Create buyer account”, then buyer home features those products.

### US-09 Find a farmer

As a buyer, I want to search farms, so I can find someone who sells what I need.

**FR-22, FR-23**

- Given the directory, when I search “Billy”, then Billy Fields is listed.
- Given the directory, when I search for a nonsense string, then I see an empty state and no broken layout.
- Given buyer home, when my interests include Tomatoes, then a farmer who sells tomatoes is recommended.

### US-10 Contact a farmer

As a buyer, I want to reach a farmer on WhatsApp or by phone, so I can ask about this week’s harvest.

**FR-18, FR-19**

- Given Billy Haruna’s seeded profile, when I press “Contact farmer”, then I see a demo-only notice, the fictional `+234 800 000 0000` number, and WhatsApp / Call stay disabled so the demo never dials a stranger.
- Given a verified demo farm the visitor created, when I open contact, then WhatsApp and Call use `wa.me` / `tel:` built from that farm’s digits, and a new tab is marked `noopener`.

## Reviewer

### US-11 Review a submitted farm

As a reviewer, I want to approve or reject a submission, so the verification state is honest.

**FR-25**

- Given a farm in review, when I approve it, then the farmer’s profile shows “Verified farmer”.
- Given a farm in review, when I reject it with a reason, then the farmer home shows that reason.

## Anyone

### US-12 Log in and reset a password

As a returning person, I want to log in and recover a password, so I can get back to my home.

**FR-05, FR-06**

- Given an account I created, when I log in with the same phone and password, then I land on my home.
- Given a wrong password, when I submit, then I see an error and stay logged out.
- Given forgot-password, when I verify a 6-digit code and set a new password, then the old password no longer works and the new one does.

### US-13 Reset the demo

As a visitor, I want to wipe the demo data I created, so I can start again on a shared computer.

**FR-26**

- Given I am signed in, when I reset the demo and confirm, then I am on welcome and my account is gone.
- Given that reset, when I open the directory, then the seeded farms are still there.

### US-14 Read the terms

As a visitor, I want the terms and privacy notes before I agree, so I know this is a demo.

**FR-29**

- Given account creation, when I open Terms or Privacy, then I can read them and return without losing what I already typed.
