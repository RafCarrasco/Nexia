# Lighthouse AP Workflow & Payment Approval System
## Sanitized Product Context Brief

**Version:** 2.0  
**Audience:** Product/design/engineering discussion  
**Purpose:** Give an external AI or collaborator enough context to understand the current AP workflow, the operational pain points, and the proposed system — without exposing sensitive information.

---

## 1) What this document is

This is a **sanitized context brief** about an Accounts Payable workflow operated by Lighthouse for multiple client companies, and a proposed internal product to improve payment approval operations.

It is designed to be shared safely with:
- an AI assistant
- a developer
- a product collaborator
- a designer
- a technical cofounder/friend

It intentionally excludes:
- personal data
- confidential client identifiers beyond generic examples
- exact email addresses
- banking credentials or bank process secrets
- real invoice values
- sensitive contracts
- internal-only private operational details that are not needed to understand the product

---

# 2) Executive summary

Lighthouse runs a recurring **Accounts Payable (AP) operation** for multiple companies/clients.

Today, the workflow relies on:
- a large Excel spreadsheet used as the main payment tracker
- OneDrive as the document repository
- manually prepared approval emails sent to clients
- manual status updates after approval

This works, but creates clear operational pain points:
- high manual effort
- copy/paste dependency
- weak traceability
- fragmented status control
- difficulty scaling as volume grows
- too much reliance on email threads and spreadsheet discipline

The proposed solution is **not** a full ERP and **not** a banking platform.

The correct framing is:

> **A payment approval workflow system**  
> that centralizes payment items, supporting documents, approval requests, client responses, and internal operational status — while continuing to use OneDrive as the document repository.

---

# 3) Current business context

## 3.1 Nature of the operation
The AP team supports multiple client companies and regularly handles:
- vendor invoices
- tax-related payments
- service fees
- recurring operational charges
- reimbursements
- other payment obligations

For many of these items, the team must:
1. receive or organize the supporting documents
2. register the payment internally
3. prepare a client approval request
4. send it by email
5. wait for the client response
6. move approved items to the next step
7. track what is paid, pending, questioned, or still blocked

## 3.2 Multi-company environment
The workflow is not for just one company.  
It serves **multiple entities/clients**, which means:
- there is volume
- there are recurring approvals
- there are different approvers
- there is a need for structure and repeatability

This is one of the main reasons Excel + email becomes fragile over time.

---

# 4) Current process in plain language

## 4.1 Internal control
The team uses a large Excel spreadsheet internally as the main operational tracker.

This spreadsheet is effectively the current system of record.

It includes columns such as:
- due date
- vendor
- description
- amount
- status
- remarks
- other internal operational information

## 4.2 Building an approval request
When it is time to request approval:
- the team filters the spreadsheet
- selects the payment lines pending approval
- copies those lines into the body of an email
- attaches or references the supporting documents
- sometimes adds a “special remark”
- sends the email to the client approver

## 4.3 After approval
Once the client approves:
- the team goes back to the spreadsheet
- manually updates the status
- uses that updated status to know the item can move forward operationally

This means the spreadsheet is used for:
- internal organization
- approval preparation
- status progression
- post-approval tracking

---

# 5) What the current spreadsheet (“Sample”) actually is

A quick explanation of the current spreadsheet:

> It is the team’s master operational payment tracker.

Its role today is to:
- register payment items
- store the core operational fields
- identify what is pending approval
- support preparation of client approval emails
- track post-approval status changes

In practice, it is doing the job of a lightweight internal system — but through Excel.

---

# 6) Current document storage model

The company uses **OneDrive** as the main document repository.

Documents are already stored there in organized folder structures, typically by:
- company/entity
- year
- month
- document files (usually PDFs and supporting files)

A simplified example of the logic:
- company folder
- accounting movement folder
- year
- monthly folders
- payment-related PDF documents

This is important because the future system does **not** need to replace document storage.

Instead:

> **OneDrive should remain the storage layer**  
> and  
> **the new system should become the workflow/control layer**

That is the cleanest and most realistic architecture.

---

# 7) Core problems to solve

The system should be built around the real problems, not around generic “digitalization”.

## 7.1 Manual effort
Too much time is spent on:
- filtering Excel
- copying data into emails
- organizing attachments
- checking who approved what
- updating statuses manually

## 7.2 Weak traceability
Approval history is fragmented across:
- email threads
- spreadsheet notes
- human memory
- scattered documents

This makes it harder to answer:
- who approved this?
- when?
- which items were approved?
- was an item questioned?
- what was the client’s comment?

## 7.3 Status fragmentation
The current method makes it easy for status to become inconsistent, especially if:
- email responses are unclear
- multiple items are in the same email
- items move at different speeds
- one item is questioned while others are approved

## 7.4 Scaling risk
The current process may be workable at lower volume, but becomes increasingly fragile with:
- more companies
- more approvers
- more documents
- more deadlines
- more internal users

## 7.5 Approval as the real bottleneck
This is not just a “payment list” problem.

The real bottleneck is:

> **approval workflow + document access + traceability + status progression**

That is what the future product should solve.

---

# 8) Product vision

The proposed system should be:

## A payment approval workflow platform
It should manage:
- payment items
- supporting documents
- approval requests
- client feedback
- internal operational stages
- history/audit trail

It should **not** initially try to become:
- a full ERP
- a complete AP suite
- a banking execution system
- an accounting platform
- a reconciliation product

That wider scope can kill focus.

The first job is simple:

> Make the payment approval process structured, trackable, and scalable.

---

# 9) Core product model

The most important design decision is this:

## The main entity should be an **Approval Request**
Not an isolated payment.

Why?

Because in real life the team sends:
- grouped approvals
- multiple payment items together
- one communication that contains several lines/items

So the system should reflect reality.

## 9.1 Approval Request
An Approval Request contains:
- company/client
- approver
- general note/remark
- many payment items
- linked documents
- request-level status
- send/view/respond timestamps
- activity history

## 9.2 Payment Item
Inside each request are payment items.

Each item contains:
- vendor
- description
- due date
- amount
- category/type
- special remark
- linked document(s)
- item-level status
- optional approver comment

This gives the right balance:
- grouped communication
- item-level control

---

# 10) Recommended architecture principle

## Keep storage and workflow separate

### OneDrive
Use for:
- official files
- supporting PDFs
- repository structure
- historical storage

### New system
Use for:
- item registration
- internal organization
- approval workflow
- status control
- client portal
- logs/history
- dashboards/filters

Simple summary:

> **System = brain**  
> **OneDrive = filing cabinet**

---

# 11) Internal workflow design

This section ignores the client email details for a moment and focuses on how the internal team should operate inside the system.

## 11.1 Create payment items
Internal users create payment items with fields such as:
- company
- vendor
- description
- amount
- currency
- due date
- category/type
- reference number
- special/internal remark
- assigned user
- linked document
- optional urgency flag

## 11.2 Review item completeness
Before an item is truly ready, the team should confirm:
- required fields are filled
- supporting document exists
- due date is correct
- remarks are added if needed

## 11.3 Group items into an approval request
The user selects one or more items and groups them into a request.

This reflects the real “email package” logic from today.

## 11.4 Track internal movement
After the external approval response, approved items continue moving through internal operational statuses until they are paid.

---

# 12) Status model

A strong status model is essential.

## 12.1 Request-level statuses
Recommended:
- Draft
- Sent for Approval
- Viewed
- Approved
- Partially Approved
- Questioned
- Rejected
- In Progress
- Completed
- Cancelled

## 12.2 Item-level statuses
Recommended:
- Draft
- Waiting Documentation
- Pending Review
- Ready
- Approved
- Questioned
- Rejected
- Ready to Schedule
- Scheduled
- Awaiting Bank Release
- Paid
- Cancelled

## 12.3 Why both levels matter
A request can contain 10 items:
- 7 approved
- 2 questioned
- 1 rejected

So:
- request = **Partially Approved**
- items each have their own truth

This is much more realistic than a single flat spreadsheet status.

---

# 13) Client-facing experience

The client should receive an email with:
- a short summary
- a secure magic link

The approval itself should happen inside the system.

## 13.1 What the client should see
The portal/page should be minimal and clear.

At most, the client sees:
- company name
- request number
- sent date
- high-level note
- item count
- total amount
- list of payment items
- per-item document access
- per-item action options

## 13.2 Per-item actions
Recommended actions:
- Approve
- Question
- Reject (optional depending on product rules)

Questioning an item should allow a comment.

## 13.3 Important design principle
The client should **not** see internal operational details such as:
- internal owners
- internal queue stages
- internal comments
- folder structures
- hidden workflow logic

The portal must be simple.

---

# 14) Role of email in the future

Email should remain part of the process, but its role changes.

## Current reality
Email is:
- the notification
- the approval medium
- the record (poorly)

## Future ideal
Email is:
- the notification only

The system becomes:
- the approval medium
- the record
- the status source of truth

This preserves user familiarity while improving operational control.

---

# 15) What happens to Excel after implementation

If the system is successful, Excel should stop being the primary operational tool.

Keeping both:
- spreadsheet as official control
- system as official control

would create:
- duplication
- rework
- conflicts
- uncertainty

## Recommended transition path
### Phase 1
Spreadsheet and system coexist for safety.

### Phase 2
System becomes the main operational source.

### Phase 3
Spreadsheet is retired from daily operations and kept only for:
- legacy reference
- exports
- transitional backup
- special reporting

That should be the target.

---

# 16) Internal UI recommendations

The internal UI should feel operational and efficient, not decorative.

A **table-first interface** is recommended because it matches the team’s current way of working.

## 16.1 Core table columns
Examples:
- Company
- Due Date
- Vendor
- Description
- Amount
- Status
- Assigned To
- Document
- Last Update

## 16.2 Useful views
Recommended default views:
- All Payments
- My Queue
- Due Soon
- Waiting Documentation
- Ready to Schedule
- Awaiting Client Response
- Paid This Month

## 16.3 Dashboard summary metrics
Useful top-line indicators:
- pending items
- overdue items
- items missing documentation
- approved not scheduled
- awaiting bank release
- paid this month
- total amount pending

## 16.4 Batch actions
Important for scale:
- change status in bulk
- assign owner in bulk
- group selected items into a request
- export filtered view
- move selected items to next stage

---

# 17) OneDrive integration recommendations

The system should not force users to manually browse folders every time.

Instead, each item/request should store:
- file name
- document type
- link to the file in OneDrive

## 17.1 Good practical rule
The user should open the payment item and click directly into the relevant document.

The workflow should never depend on:
> “Go to the folder and search for the file yourself.”

## 17.2 Naming and organization
If possible, over time, improve document consistency through:
- clearer file naming
- clearer monthly categorization
- separation by document type when useful

But the system does not need a full storage redesign to be useful.

---

# 18) MVP scope

The project should start lean.

## 18.1 Recommended MVP
Must-have:
- company/client registration
- approver registration
- payment item creation
- item list/table with filters
- document linking (OneDrive URLs)
- approval request creation
- email send with magic link
- client portal with item-level action
- internal dashboard
- basic activity log/history

## 18.2 What should wait
Do **not** overload the first version with:
- banking integration
- payment release automation
- accounting features
- complex BI/reporting
- advanced permission logic
- reconciliations
- procurement modules
- contract management

Those can come later if there is real demand.

---

# 19) Commercial/product potential

This idea is valid internally and also may have future product potential.

## 19.1 Internal validity
It is **not excessive** in this context because the operation has:
- repetitive approval requests
- multiple client entities
- multiple payment items
- supporting documents
- recurring manual work
- status complexity

So as an internal system, it is justified.

## 19.2 Potential external positioning
If productized later, it should be positioned as:
- payment approval workflow software
- AP approval portal
- document-backed payment approval system
- approval + traceability layer for outsourced AP operations

## 19.3 Best-fit external users
Likely fit:
- BPO finance teams
- outsourced AP providers
- multi-entity finance operations
- organizations with decentralized approval flows
- teams where execution and approval are separated

## 19.4 Poor-fit external users
Likely poor fit:
- tiny businesses with simple owner-managed payments
- businesses that do not need formal approval logs
- very low-volume operations

---

# 20) Main product risk

The main risk is not that the idea is bad.

The main risk is building either:

## 20.1 Something too broad
Trying to become:
- ERP
- finance suite
- payment platform
- accounting tool

This creates complexity too early.

## 20.2 Something too specific
Building only for one internal workflow with no adaptability.

This would make external productization hard later.

## 20.3 Recommended balance
Build for the real internal workflow first, but keep a small amount of flexibility:
- editable statuses
- configurable email templates
- configurable categories
- support for multiple approvers
- company-specific settings
- flexible document link structure

---

# 21) Product strategy recommendation

A sensible path is:

## Stage 1 — Internal-first MVP
Build the smallest version that eliminates:
- manual copy/paste dependency
- scattered approval history
- spreadsheet-only status control

## Stage 2 — Validate real operational gains
Measure whether it improves:
- speed
- clarity
- status accuracy
- follow-up efficiency
- document access
- internal visibility

## Stage 3 — Controlled external testing
Test with a small number of suitable workflows or clients before treating it as a SaaS product.

Only after that should pricing, packaging, and broader product strategy be considered.

---

# 22) Suggested product summary for an AI or collaborator

If someone needs a short, accurate description, use this:

> Lighthouse currently manages AP approvals through Excel, OneDrive, and manual email workflows.  
> The proposed product is a payment approval workflow system that centralizes payment items, supporting documents, grouped approval requests, client responses, and internal status progression.  
> OneDrive remains the document repository, while the new system becomes the operational control and approval layer.

---

# 23) Final conclusion

This project makes sense.

It is not overengineering if it stays focused on the real operational pain:
- payment item organization
- supporting documents
- grouped approval requests
- client response capture
- item-level traceability
- internal status progression

The best version of this idea is:

> **A lean, operationally focused approval workflow system**  
> built first for internal AP efficiency,  
> with enough flexibility to become a future product if validated.

---

# 24) One-paragraph version

Lighthouse currently manages a multi-company AP workflow using a large Excel tracker, OneDrive for files, and manually prepared approval emails. The proposed solution is a focused payment approval workflow system — not a full ERP — where internal users create and organize payment items, attach OneDrive documents, group items into approval requests, and send clients a secure link to approve or question items individually. The system becomes the source of truth for approval history and operational status, while OneDrive remains the storage layer. The project is valid internally and could later have product potential if kept simple, focused, and adaptable.

