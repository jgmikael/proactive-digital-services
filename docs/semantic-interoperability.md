# Semantic interoperability

The [WE BUILD WP4 group](https://github.com/webuild-consortium/wp4-semantics-group) and [attestation catalogue](https://github.com/webuild-consortium/webuild-attestation-rulebooks-catalog) informed the separation of terms, vocabularies, shapes and issuer requirements. [Metatietovaranto](https://github.com/jgmikael/metatietovaranto) and the [ELM exercises](https://github.com/jgmikael/webuild-elm-attestation-examples) provide related experimental examples. The [EBWV site](https://w3id.org/ebwv/) identified version 0.1 during review. All domain terms here are locally authored. No EBWV term equivalence is asserted.

## Follow one claim

1. HR records a change in assignment duration. The event lists a revision. The event catalogue maps WorkAssignmentPeriodChanged to the days attribute.
2. The agent obtains a WorkAssignment credential. The JSON-LD context expands days to https://jgmikael.github.io/proactive-digital-services/vocab#days.
3. The application profile constrains present days values to a single integer. The service catalogue separately requires that field and the Employer HR issuer. A correctly typed value alone cannot prove the issuer or establish eligibility.
4. The social security provider and labour authority can accept the same signed duration claim. The posting service also checks that a current A1 receipt exists. Open Semantics, choose days, then inspect the wallet and presentation history.

## Files and verification

[SKOS](../artifacts/terms.ttl) defines meanings. [OWL](../artifacts/vocabulary.ttl) supplies experimental classes and properties. [SHACL](../artifacts/profiles.ttl) constrains individual attributes and selected mandate and result fields. [JSON-LD](../artifacts/context.jsonld) gives operational identifiers. The shapes are partial profiles. Full VC conformance and external ontology reasoning are outside the experiment.

The generator uses the same catalogue as the demo. Tests parse Turtle, expand JSON-LD using the cached W3C context, validate RDF graphs with SHACL and reject an incorrectly typed duration. The runtime checks the catalogue's semantic identifiers directly. It does not execute a browser-based OWL reasoner.

[VC 2.0](https://www.w3.org/TR/vc-data-model-2.0/) · [JSON-LD 1.1](https://www.w3.org/TR/json-ld11/) · [SHACL](https://www.w3.org/TR/shacl/) · [OWL 2](https://www.w3.org/TR/owl2-overview/) · [SKOS](https://www.w3.org/TR/skos-reference/)
