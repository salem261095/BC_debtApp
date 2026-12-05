# Debt Ledger · Domain and mobile architecture

This review uses [the legacy SQL dump](u364264352_cdms_db.sql). The export contains DDL only. No legacy application source was found in this workspace. **Verified** describes what the dump defines. **Inferred** describes workflows the schema can support. **Proposed** describes decisions for the new app.

## DEBT-003 · Database evidence and business domain

### Verified schema

All five tables have an unsigned auto-increment integer `id` primary key.

| Entity | Columns and constraints | Relationship |
| --- | --- | --- |
| `clients` | Required `name`, optional `nickname`, `mobile`, and `address`. Mobile is unique when present. Creation and update timestamps. | One client can have many transactions. |
| `users` | Required `name` and `password`, optional `label_name`. Role values are `admin`, `accountant`, and `viewer`, with `viewer` as the default. `dark_mode` is a tinyint defaulting to 0. Creation and update timestamps. | Many transaction and audit rows can reference one user. |
| `transactions` | `client_id`, `user_id`, `shift` (`morning` or `evening`, default `morning`), `type` (`debt` or `payment`), `amount` as `BIGINT UNSIGNED`, optional `notes`, `updated_at`, and `updated_by`, and required `created_at`. | Both foreign keys cascade ID updates. Deletes have no cascade. `updated_by` is a nullable unsigned integer without a foreign key. |
| `audit_logs` | Required `user_id`, `action_type` (`create`, `update`, `delete`), `table_name`, `record_id`, and `created_at`. `old_values` and `new_values` are nullable text. | The actor foreign key cascades updates and deletes. The target table and record are identified by values without a target foreign key. |
| `app_settings` | Unique `setting_key`, nullable text `setting_value`, and auto-updated `updated_at`. | Independent set of settings rows. |

The client indexes cover name, nickname, and mobile. Transaction indexes support access by client, user, type, shift, or date. Audit indexes cover actor, table and record, and date. User roles are indexed. The export defines no audit triggers and no unique key on `users.name`. An unsigned amount can store 0 through 18,446,744,073,709,551,615. Amounts must retain exact integer precision across the API.

### Inferred workflows and supported features

| Feature group | Operational flow | Database evidence and limits |
| --- | --- | --- |
| Client intake and maintenance | Search by name, nickname, or mobile, open a client, and create or update contact details. | `clients` fields and search indexes. Mobile uniqueness supports duplicate checking when a mobile is supplied. |
| Client ledger and transaction entry | Open a client or the global ledger, record a debt or payment for a shift, then review its details. | `transactions.client_id`, `user_id`, `type`, `shift`, `amount`, and `notes`. Creation and optional edit metadata support attribution. Edit eligibility and reversal rules are open. |
| Shift review and reconciliation | Filter activity by client, date, type, or shift and review the related records. | `transactions` filter fields and indexes. A running balance, allocation of payments, overpayments, or shift close would need business rules. |
| Sign-in, account administration, and preferences | Establish user identity, apply the approved role policy, and save theme preference. | `users.name`, `password`, `role`, `label_name`, and `dark_mode`. Login identity, password format, recovery, and account lifecycle are open. |
| Audit review | Review recorded changes by actor, target, action, or date, opening snapshots when present. | `audit_logs` actor, action, target, and snapshot fields. Coverage and snapshot format are open. |
| App settings | Read known global setting keys and edit approved values. | `app_settings.setting_key` and `setting_value`. Available keys, allowed values, and business effects are open. |

### Proposed role policy

| Legacy role value | Candidate permissions for approval |
| --- | --- |
| `admin` | Read clients and ledger, maintain client records, record transactions, and access approved user administration, app settings, and audit tools. |
| `accountant` | Read clients and ledger and record debts or payments. Transaction edits require an agreed policy. |
| `viewer` | Read clients and ledger. |
| All authenticated roles | View their own profile and manage their theme preference. |

An audit-only capability could be added later if there is an operational need. A new persisted role would require an approved schema change and migration. Keep deletion, account recovery, dashboard totals, and payment allocation outside the first implementation scope until their rules are agreed.

## DEBT-004 · Proposed mobile architecture

### Navigation and data flow

- Restore the session on launch, then show sign-in or the authenticated tabs. Open **Clients** by default. Use **Ledger** for cross-client activity and **More** for Profile, Audit, App Settings, and Users. Show staff tools by capability and enforce the same checks on the API.
- Push details from their list. Open create and edit in a focused form, preselecting the client from Client Detail. Refresh the affected list and detail after a confirmed save. Leave Dashboard out of the first release until its balance and reporting rules are agreed.
- Use Bglani's route, feature, and shared-component conventions in Expo Router. Keep ledger data behind the independent VPS API, use secure session storage, and preserve full-range amounts as decimal strings. First-release writes require connectivity. Keep failed form input available for retry and resolve an ambiguous save outcome before retrying. Offline sync needs a separate design.
- Provide accessible labels and touch targets, safe-area and keyboard handling, and single-column forms. Keep Arabic text intact and test mixed-direction names, phone numbers, and amounts.

### Screen inventory

Every screen below is proposed. Read views handle loading, retryable error, offline, and missing or forbidden records where applicable. Lists distinguish empty data from no search matches. Forms validate field errors, retain unsaved input on recoverable failure, and show saving, success, and conflict states. A session expiry returns the user to sign-in.

| Screen | Data and SQL evidence | Actions and components | Validation and specific states |
| --- | --- | --- | --- |
| Session gate | Session is application state. A restored user resolves `users.id`, `role`, and `dark_mode`. | Show startup progress, resume an existing session or open sign-in. | Handle expired session and retryable startup errors. |
| Sign-in | `users.name` and `password` are evidence for credentials. | Submit an identifier and masked password, retry. | Require both fields and show a generic sign-in failure. Identifier and password compatibility are open. The API keeps `users.password` server-side. |
| Clients | `clients.id`, `name`, `nickname`, `mobile`. | Search field, paginated results, open client, add when permitted. | Blank query shows all accessible clients. Separate initial loading from loading another page. |
| Client detail | `clients.name`, `nickname`, `mobile`, `address`, timestamps and `transactions.client_id`. | Contact details, recent client activity, open full history, add transaction and edit client when permitted. | Missing contact fields and empty activity each have their own state. |
| Client editor | `clients.name`, `nickname`, `mobile`, `address`. | Labeled text inputs, save, discard confirmation. | Require name up to 100 characters. Nickname up to 255 and mobile up to 20 are optional. Treat phone as text, preserve a leading zero, and show the server's duplicate-mobile error. |
| Ledger | `transactions.client_id`, `user_id`, `type`, `shift`, `amount`, `created_at` and joined client name. | Paginated activity rows, client/date/type/shift filters, open detail, add when permitted. | Validate the date range. Keep a client-scoped view when reached from Client Detail. |
| Transaction detail | `transactions` fields, joined `clients.name` and `users.name` for the creator, plus optional edit metadata. | Read-only summary, notes, open client, edit when permitted. | Show an unavailable editor label when `updated_by` cannot be resolved. Preserve the original amount and type. |
| Transaction editor | `transactions.client_id`, `type`, `shift`, `amount`, `notes` and server-managed actor fields. | Client picker, debt/payment and shift selectors, amount and notes inputs, save. | Require a valid client and known enums. Default new entries to morning. Validate the unsigned integer storage range exactly. Amount units and whether zero is allowed in new entries are open. |
| More | Proposed access policy using `users.role`. | Display links to Profile and approved staff tools. | Resolve access before showing restricted links. The API independently checks permission. |
| Profile | `users.name`, `label_name`, `role`, `dark_mode`. | Show identity and role, change theme, sign out. | Report theme-save failure and retain the last saved preference. |
| Users / user editor | `users.id`, `name`, `label_name`, `role`, timestamps. | Restricted user list and form for approved account or role changes. | Validate name and label lengths up to 100 and require an allowed role where applicable. Account creation and credential reset depend on the authentication policy. |
| App settings | `app_settings.setting_key`, `setting_value`, `updated_at`. | List keys and open an editor for approved settings. | Unique key up to 50 with nullable value. Confirm key-specific validation and the editable keys before enabling writes. |
| Audit list | `audit_logs.user_id`, `action_type`, `table_name`, `record_id`, `created_at`. | Filter by actor, action, or date and open an entry. | Validate date range and the action filter. |
| Audit detail | Selected `audit_logs` entry with `old_values` and `new_values`. | Read authorized snapshots and open the related record when available. | Support missing snapshots and missing target records. Treat snapshot text as untrusted and redact sensitive data before display. |

### Approval decisions

Approve the tab structure, screen scope, and provisional role matrix. Sign-in identity, legacy hash format, write and delete policy, amount unit and zero-value rule, audit coverage and settings semantics remain open. Use synthetic data for planning and subsequent development to test valid, empty, denied, and failure cases while DEBT-002 awaits the historical export.
