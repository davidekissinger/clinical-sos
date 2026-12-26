# Enrollment rehearsal

This isolated, dependency-free simulation models version 0.4. It uses only fictional data and never grants a license or contacts a service. Run from the repository root with Node 22 or later.

    node --test tests/enrollment-automation.test.mjs
    node tools/enrollment/build.mjs

Open ClinicalSOS_Enrollment_Demo.html locally. Try the paid scenario, add the missing pharmacy sign-off and change the order. Try a privacy exception, pending invoice and expired term. Export the checklist before closing the tab. CSV history is for training only.

The document page numbers refer to the 23-page version 0.4 enrollment PDF. Phase A routes to a business services agreement. B and C route to a software agreement. Adding consulting adds a work order. A yes or unknown privacy answer routes to review and blocks standard checkout even when other items are complete. T numbers reference technical evidence and C numbers reference commercial evidence. The limited A/B evidence subsets are proposed rehearsal defaults. They are not clinical acceptance criteria.

The test file joins the existing tests glob. The optional workflow builds the offline artifact on relevant pushes. No changes to portal routing, build output in dist, clinical storage, billing, secrets or production access are needed.

Before integrating with the commercial service, enforce verified tenant and actor scope on the server. Bind approvals to immutable order, site, build, document versions, signer identity and review date. Revalidate stale evidence. Use verified provider events and authoritative invoice state, durable event deduplication, atomic entitlement updates and a separate queue for license issuance. Client state and fixture inputs must never be trusted for any of these decisions. Keep archival access independent of billing. Never connect this demo to production.
