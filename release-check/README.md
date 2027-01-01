# Check a released MCP server

Run one published npm server in your own GitHub Actions runner. The check installs the locked release, starts its Node binary over stdio, and compares an actual tool result with the output you expect. A dated JSON receipt records the package version and integrity, client revision, runtime, fixture digest and each contract result.

## Set up your fixture

1. Copy the [JobScout fixture](jobscout) into your repository, for example as `eval/release`. Leave out the example receipt.
2. In `package.json`, put your public npm package at an exact version in `dependencies` and name its stdio binary in `rackCheck.bin`. Regenerate and commit the lock with `npm install --package-lock-only --ignore-scripts --registry https://registry.npmjs.org` in the fixture directory.
3. Edit `suite.json` and its fixtures. Include a call with a synthetic input and the expected output in a golden JSON file or a result schema. A useful negative case exercises a rejected input. The [harness suite reference](https://github.com/SarutobiSasuke8/mcp-eval-harness/tree/f297c7abe6be7e13402893c5703769c2ed2ab52d) covers the assertions. The Rack action sets the target to the locked package binary.
4. Save the workflow below under `.github/workflows/rack-release.yml` and run it from your Actions tab. Update the version and lock after publishing each release.

```yaml
name: Check released MCP package
on: workflow_dispatch
permissions:
  contents: read
jobs:
  release-check:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262
        with:
          persist-credentials: false
      - uses: SarutobiSasuke8/mcp-rack/release-check@d25f4dd3004b8b6229cf2ccd48759a41b4ae2440
        with:
          fixture: eval/release
          receipt: ${{ runner.temp }}/rack-release-receipt.json
      - uses: actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02
        if: ${{ !cancelled() }}
        with:
          name: rack-release-receipt
          path: ${{ runner.temp }}/rack-release-receipt.json
          if-no-files-found: ignore
```

The check runs code from the package on the maker's runner. Use a fresh hosted runner, review the fixture and keep the job free of credentials. This version supports JavaScript stdio binaries that can start after an npm install with lifecycle scripts disabled.

A failed comparison writes a failed receipt and exits 1. An installation or configuration error fails the job before a workflow verdict is available. Link the Actions run, source revision and receipt with your server suggestion. For a durable link after Actions artefacts expire, commit the receipt or attach it to the release. A pass covers the workflows named in that receipt.

## JobScout 0.3.1 proof

The [Windows receipt](jobscout/receipt.windows.json) records the npm release running with Node 22.22.1 and MCP SDK client 2.2.0. The suite found the expected tools, classified 2 sample jobs, made a briefing with the expected canonical link, and rejected an excessive search limit. All inputs were synthetic. The installed 0.3.1 executable was also independently checked for its opt-in MCP Apps resource and unchanged default-disabled behaviour. Live job-board connectivity and hosted HTTP use are outside this receipt.

To reproduce locally, use the same Node version, a checkout of this repository, and the [pinned evaluator](https://github.com/SarutobiSasuke8/mcp-eval-harness/tree/f297c7abe6be7e13402893c5703769c2ed2ab52d). From the Rack checkout run the following, substituting your evaluator checkout path.

```sh
npm ci --prefix /path/to/mcp-eval-harness --ignore-scripts
npm --prefix /path/to/mcp-eval-harness run build:package
npm ci --prefix release-check/jobscout --ignore-scripts
node release-check/run.mjs release-check/jobscout /path/to/mcp-eval-harness receipt.json
```

To test failure detection, use a temporary copy of the fixture and change the expected URL in `briefing.golden.json`. The briefing contract should fail with exit 1 while the remaining 3 pass.
