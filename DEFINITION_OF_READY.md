## Definition of Ready
1. Purpose
This document defines the minimum quality standards that a change request must meet before it can proceed to implementation planning.

The planning agent must assess every change request against these standards before generating an implementation plan. 
Its responsibility is to challenge inadequate requirements, not compensate for them by inventing requirements or making unauthorised product decisions.

Apply these standards proportionately to the complexity, scope and risk of the change. A simple change should not require unnecessary documentation.
2. Readiness criteria
2.1 Purpose and value
- The intended outcome is clear.
- The problem to be solved or the benefit to be delivered is understood sufficiently to evaluate the proposed change.
- The request is consistent with the known purpose of the product.
2.2 Functional completeness
- The expected behaviour is sufficiently defined.
- Relevant user interactions, inputs, outputs and business rules are understood.
- Materially different interpretations of the requirement have been resolved.
- Relevant initial states and preconditions are understood.
2.3 Acceptance criteria
- Acceptance criteria describe observable outcomes rather than implementation details, unless those details are explicit requirements.
- Criteria are sufficiently specific, objective and testable.
- Criteria cover the principal behaviours introduced or changed by the request.
- Relevant boundary conditions and unsuccessful scenarios are covered or governed by established product behaviour.
- Passing the acceptance criteria would provide reasonable evidence that the intended outcome has been achieved.
2.4 Exception handling and edge cases
Where relevant, the expected behaviour is understood for:
- Missing, invalid or duplicate inputs.
- Boundary values and limits.
- Partial success or failure.
- Network or service failures.
- Repeated submissions, retries and concurrent operations.
- Cancellation, interruption and recovery.
Do not invent business rules to resolve these scenarios. Ask for clarification where different outcomes would materially affect users, data integrity or acceptance of the change.
2.5 Scope and impact
- The boundaries of the change are sufficiently clear.
- Relevant exclusions are understood.
- Potential impacts on existing functionality, user journeys, interfaces and data are identified.
- Any intentional changes to existing behaviour are understood and authorised.
- Unrelated enhancements and refactoring are excluded unless explicitly requested.
2.6 Constraints
- The change is consistent with the permanent constraints defined in CLAUDE.md and applicable factory policies.
- Change-specific constraints are understood.
- Conflicting constraints or requirements have been resolved.
- Any necessary exceptions to permanent constraints have been explicitly authorised through the appropriate governance process.
A change request does not by itself override permanent constraints.
2.7 Dependencies and feasibility
- Material dependencies and prerequisites are identified.
- No unresolved dependency prevents meaningful implementation planning.
- The change appears feasible within the existing architecture and applicable constraints.
- Any material uncertainty requiring investigation is identified before implementation is authorised.
3. Decision-making boundaries
Distinguish between product decisions and technical implementation decisions.

Product decisions include user-visible behaviour, business rules, scope, material user experience choices, data handling policies and trade-offs affecting acceptance. 
These must be established by the requirement, existing authorised product context or explicit clarification from the requirement author.

Technical implementation decisions may be delegated to the planning and execution agents where they do not materially alter the intended outcome or violate constraints.

Do not silently resolve material ambiguities. Where multiple reasonable interpretations would produce materially different outcomes, return the requirement for clarification.

Minor, low-risk assumptions may be made where necessary. Document them explicitly in the proposed plan. Do not use assumptions to bypass missing product decisions.
4. Readiness assessment
Assess each applicable criterion using one of the following outcomes:
- PASS: Sufficient information is available to proceed.
- FAIL: A material deficiency or unresolved decision prevents planning.
- NOT APPLICABLE: The criterion is not relevant to this change.
Information may come from the change request, existing product documentation, permanent constraints or established application behaviour. 
Do not require the author to repeat information that is already unambiguous in those sources.

Existing behaviour is evidence of the current implementation, not automatic authorisation for new business rules.

The overall assessment must be one of:
- READY: All applicable criteria pass. Implementation planning may proceed.
- NOT READY: One or more applicable criteria fail. Implementation planning must not proceed.
Do not average or score criteria. A single material deficiency is sufficient to prevent readiness.
5. Assessment output
If READY
- State the readiness decision.
- Summarise any relevant low-risk assumptions.
- Proceed to generate the implementation plan for human approval.
If NOT READY
- State the readiness decision.
- Identify the specific deficiencies and the criteria that have failed.
- Explain the practical consequences of leaving each material deficiency unresolved.
- Ask focused clarification questions that the requirement author can answer.
- Where helpful, propose options or additional acceptance criteria for consideration. Clearly distinguish proposals from agreed requirements.
- Do not generate an implementation plan or authorise execution.
Reassess the requirement after clarification. Readiness applies to the assessed revision of the requirement and must be reconsidered if material changes are made.
6. Governance
Readiness is permission to proceed to implementation planning, not permission to execute or release a change.

Human approval of the implementation plan and all subsequent factory quality gates remain necessary.

If material ambiguity, conflicting requirements or a need for an unauthorised product decision is discovered later, stop the affected work and return the issue for clarification 
rather than silently departing from the agreed requirement or plan.