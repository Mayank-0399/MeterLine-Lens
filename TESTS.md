# Test plan

The assignment requires at least eight automated tests. At least five must cover cost calculations, including a check that savings levers are not counted twice. At least two must cover validation of AI intake output. Add each test below when it exists, with its file, purpose, and command.

## Planned coverage

| Test area | Cases to cover | Status |
| --- | --- | --- |
| Cost engine | Base input/output token arithmetic | Planned |
| Cost engine | Monthly request scaling | Planned |
| Cost engine | Cheapest model that meets the selected quality tier | Planned |
| Cost engine | Cache savings only on repeated-prefix traffic | Planned |
| Cost engine | Batch savings only on eligible traffic, with no double counting | Planned |
| Intake validation | Accept a valid structured draft | Planned |
| Intake validation | Reject malformed or out-of-range model output | Planned |
| Workload validation | Reject missing fields and invalid percentages | Planned |

## Run command

The package script is intended to run tests with `npm test`. Dependencies could not be installed in the current environment, so this command and the planned cases have not been verified. Update this document with the actual test filenames and results after implementation.
