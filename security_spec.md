# Result Analysis System Security Rules Spec

## 1. Data Invariants
- **Admin Full Access**: Registered administrators (`admins/{uid}`) have full access (read, write) across all collections.
- **Teacher Restrictive Writes**: Authenticated teachers (`teachers/{uid}`) can only update specific marks fields matching their assigned subject. They cannot modify student metadata (name, studentId, semester, section, CGPA) or other subjects.
- **Student Empty Writes**: Students can read their own records but cannot edit any fields.
- **Strict Integrity**: Every document must respect fields boundaries, types, and required lists.

## 2. The "Dirty Dozen" Payloads (Permission Denied Tests)
1. **Unauthenticated Write**: An anonymous client tries to create a student.
2. **Student Self-Update**: Student tries to change their own DBMS marks from 40 to 95.
3. **Teacher Cross-Subject Edit**: A teacher assigned to `os` tries to update `dbms` marks.
4. **Teacher Metadata Poisoning**: A teacher tries to change a student's `name` or `studentId`.
5. **Admin Registration Hijack**: A student tries to register themselves in `admins/`.
6. **Path Variable ID Injection**: Document created with a 200KB junk string as ID.
7. **Negative Marks Input**: Marks set to negative `-10` or exceeding limits `500`.
8. **Invalid Attendance**: Student attendance set to `120%` or `-5%`.
9. **Null Parent relational exists**: Attempting to set an invalid semester.
10. **Bypassing Whitelist fields**: Teacher updating OS marks but adding an extra `hackField: true` in the same update.
11. **Type Poisoning**: Sending `dbms: "Ninety-Five"` instead of an integer.
12. **Tampering Immutables**: Changing the created studentId of an existing record.

This spec enforces Zero-Trust for the database, preventing unauthorized visual and structural tampering.
