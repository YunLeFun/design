import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const registryPath = resolve(root, 'registry.json')
const outDir = resolve(root, 'packages/public/r')
const REGISTRY_ITEM_SCHEMA = 'https://shadcn-vue.com/schema/registry-item.json'

function assertNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0)
    throw new Error(`Invalid registry manifest: "${label}" must be a non-empty string.`)
}

const rawRegistry = await readFile(registryPath, 'utf8')
const registry = JSON.parse(rawRegistry)

assertNonEmptyString(registry.$schema, '$schema')
assertNonEmptyString(registry.name, 'name')
assertNonEmptyString(registry.homepage, 'homepage')
if (!Array.isArray(registry.items) || registry.items.length === 0)
  throw new Error('Invalid registry manifest: "items" must be a non-empty array.')

await mkdir(outDir, { recursive: true })
await writeFile(resolve(outDir, 'registry.json'), rawRegistry.endsWith('\n')
  ? rawRegistry
  : `${rawRegistry}\n`, 'utf8')

for (const item of registry.items) {
  assertNonEmptyString(item.name, 'item.name')
  assertNonEmptyString(item.type, `items[${item.name}].type`)
  if (!Array.isArray(item.files) || item.files.length === 0)
    throw new Error(`Invalid registry item "${item.name}": "files" must be a non-empty array.`)

  const files = await Promise.all(
    item.files.map(async (file) => {
      assertNonEmptyString(file.path, `items[${item.name}].files[].path`)
      assertNonEmptyString(file.type, `items[${item.name}].files[].type`)
      assertNonEmptyString(file.target, `items[${item.name}].files[].target`)
      if (!file.target.startsWith('~/'))
        throw new Error(`Invalid registry target "${file.target}" in "${item.name}": expected "~/" prefix.`)

      const sourcePath = resolve(root, file.path)
      const rel = relative(root, sourcePath)
      if (rel.startsWith('..') || resolve(root, rel) !== sourcePath)
        throw new Error(`Invalid registry source path "${file.path}" in "${item.name}".`)

      const content = await readFile(sourcePath, 'utf8')
      return {
        path: file.path,
        content,
        type: file.type,
        target: file.target,
      }
    }),
  )

  const payload = {
    $schema: REGISTRY_ITEM_SCHEMA,
    name: item.name,
    ...(item.title !== undefined && { title: item.title }),
    ...(item.description !== undefined && { description: item.description }),
    dependencies: Array.isArray(item.dependencies)
      ? item.dependencies
      : [],
    ...(Array.isArray(item.registryDependencies) && item.registryDependencies.length > 0 && {
      registryDependencies: item.registryDependencies,
    }),
    files,
    ...(item.meta !== undefined && { meta: item.meta }),
    ...(item.docs !== undefined && { docs: item.docs }),
    ...(Array.isArray(item.categories) && item.categories.length > 0 && {
      categories: item.categories,
    }),
    type: item.type,
  }

  await writeFile(resolve(outDir, `${item.name}.json`), `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
}
