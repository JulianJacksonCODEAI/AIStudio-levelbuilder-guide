# Console recipes

These snippets run in the browser's developer console on a Level Builder page. Press ++f12++ and open **Console**. Try them on your own test level.

## Read a level's settings <span class="status tested">Tested</span>

Run this on any page of the level, with `{level ID}` changed to the number in the level's address. It prints every saved property, including the `mode` settings and the instructions.

```js title="Console"
fetch('/levels/{level ID}/level_properties')
  .then(r => r.json())
  .then(p => console.log(JSON.stringify(p, null, 2)))
```

Paste the `mode` part into the [Settings builder](../tools/settings-builder.md) to check it.

## Upload a CSV without the file picker <span class="status tested">Tested</span>

On a level whose **Dataset** is **None: students choose one or upload a CSV**, open the level as a student, then run this with your CSV text pasted between the backticks. Clicking **Upload CSV** and picking the file does the same thing by hand.

```js title="Console"
{
  const csv = `Name,Hair,Legs,Mammal
Dog,Yes,4,Yes
Eagle,No,2,No`;
  const input = document.querySelector('input[name=file]');
  const files = new DataTransfer();
  files.items.add(new File([csv], 'test.csv', {type: 'text/csv'}));
  input.files = files.files;
  input.dispatchEvent(new Event('change', {bubbles: true}));
}
```

## Where a student's project is saved <span class="status tested">Tested</span>

Each student's project for a level is saved as `main.json` in the project's sources. It holds the label, features, `maxDepth`, the test record numbers (`accuracyCheckRowIndices`) and past results. Look for a request to `/v3/sources/` in the browser's **Network** tab to read it. This is why a returning student keeps an old tree: see [Test your level](../test-your-level.md).
