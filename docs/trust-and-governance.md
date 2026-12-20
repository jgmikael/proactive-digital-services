# Trust and governance

The principal delegates a purpose, topics, permitted actions and service scope. A spending cap forbids transactions above the amount. An approval condition requires a human decision even below the cap. A manager must authorise every tender. The system never treats approval as permission to exceed scope. No delegation to a second agent is allowed.

Each issuer has a randomly generated Ed25519 test key. The detached signature covers the UTF-8 bytes of the exact JSON serialisation. The wallet verifies issuer, signature, validity interval and local status. Downloading a VC alone exports its claims. The evidence record includes the signature and public key. The verifier trusts local issuer bindings. Reordering properties can change the signed bytes.

Key storage and local status tables are educational. No trust registry, attested device, external revocation list, holder binding, qualified signature, production selective disclosure or standard VC proof suite is supplied. Attribute selection is simulated. A future wallet adapter must implement issuance, holder presentation, issuer trust and status including SD-JWT VC support.

The experimental mandate draws on power-of-attorney concepts. It makes no claim to implement an unpublished authorisation specification. A production migration requires a legal basis, accessible dispute channel, evidence of consent, separation of duties and a process for compensating earlier incorrect submissions.

[OpenID4VCI](https://openid.net/specs/openid-4-verifiable-credential-issuance-1_0.html) · [OpenID4VP](https://openid.net/specs/openid-4-verifiable-presentations-1_0.html) · [EUDI Architecture and Reference Framework](https://github.com/eu-digital-identity-wallet/eudi-doc-architecture-and-reference-framework)
