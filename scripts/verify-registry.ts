import type { AddressInfo } from 'node:net'
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, relative, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const pnpm = process.platform === 'win32'
  ? 'pnpm.cmd'
  : 'pnpm'
const REGISTRY_ITEM_SCHEMA = 'https://shadcn-vue.com/schema/registry-item.json'
const publicRegistryBaseUrl = 'https://design.yunle.fun/r'
const legacyRemoteRegistryUrl = process.env.YLF_REGISTRY_URL
const remoteRegistryBaseUrl = process.env.YLF_REGISTRY_BASE_URL
  ?? (legacyRemoteRegistryUrl
    ? new URL('.', legacyRemoteRegistryUrl).toString().replace(/\/$/, '')
    : undefined)

const registryFiles = {
  'ylf-agent': 'ylf-agent.json',
  'ylf-button': 'ylf-button.json',
  'ylf-dialog': 'ylf-dialog.json',
  'ylf-tokens': 'ylf-tokens.json',
} as const

type RegistryItemName = keyof typeof registryFiles

interface ConsumerDefinition {
  item: Exclude<RegistryItemName, 'ylf-tokens'>
  componentFile: 'YlfButton.vue' | 'YlfDialog.vue' | 'YlfAgentCard.vue'
  canonicalComponent: string
  mainSource: string
  additionalFiles?: readonly string[]
  tokens?: false
}

async function run(command: string, args: string[], cwd: string, extraEnv: Record<string, string> = {}) {
  const { stderr, stdout } = await exec(command, args, {
    cwd,
    env: {
      ...process.env,
      CI: 'true',
      ...extraEnv,
    },
  })

  if (stdout)
    process.stdout.write(stdout)
  if (stderr)
    process.stderr.write(stderr)
}

await run(pnpm, ['registry:build'], root)

const payloadEntries = await Promise.all(
  Object.values(registryFiles).map(async file => [
    `/r/${file}`,
    await readFile(resolve(root, 'packages/public/r', file), 'utf8'),
  ] as const),
)
const registryPayloads = new Map(payloadEntries)
let localRegistryBaseUrl: string | undefined

const server = remoteRegistryBaseUrl
  ? undefined
  : createServer((request, response) => {
      const requestPath = request.url?.split('?')[0]
      const payload = requestPath
        ? registryPayloads.get(requestPath)
        : undefined

      if (!payload || !localRegistryBaseUrl) {
        response.writeHead(404).end()
        return
      }

      response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      response.end(payload.replaceAll(publicRegistryBaseUrl, localRegistryBaseUrl))
    })

const canonicalTokens = await readFile(resolve(root, 'packages/ui/styles/tokens.css'), 'utf8')
const consumers: ConsumerDefinition[] = [
  {
    item: 'ylf-agent',
    componentFile: 'YlfAgentCard.vue',
    canonicalComponent: await readFile(resolve(root, 'packages/vue/components/YlfAgentCard.vue'), 'utf8'),
    additionalFiles: ['agent.ts', 'YlfAgentStatus.vue', 'YlfAgentTask.vue'],
    tokens: false,
    mainSource: `import { createApp, h } from 'vue'
import type { YlfAgentState } from './components/ui/agent'
import YlfAgentCard from './components/ui/YlfAgentCard.vue'
import YlfAgentStatus from './components/ui/YlfAgentStatus.vue'
import YlfAgentTask from './components/ui/YlfAgentTask.vue'
import '@yunlefun/ui/css'

const state: YlfAgentState = 'waiting'
const App = { render: () => h(YlfAgentCard, { name: 'Assistant', state, statusLabel: 'Awaiting approval' }, () => [
  h(YlfAgentStatus, { state: 'unknown', label: 'Unverified' }),
  h(YlfAgentTask, { title: 'Current task', state, statusLabel: 'Awaiting approval', taskId: 'task-1' }),
]) }
createApp(App).mount('#app')
`,
  },
  {
    item: 'ylf-button',
    componentFile: 'YlfButton.vue',
    canonicalComponent: await readFile(resolve(root, 'packages/vue/components/YlfButton.vue'), 'utf8'),
    mainSource: `import { createApp, h } from 'vue'
import YlfButton from './components/ui/YlfButton.vue'
import './styles/ylf-tokens.css'

const App = { render: () => h(YlfButton, { variant: 'accent', tone: 'coral' }, () => '开始创作') }
createApp(App).mount('#app')
`,
  },
  {
    item: 'ylf-dialog',
    componentFile: 'YlfDialog.vue',
    canonicalComponent: await readFile(resolve(root, 'packages/vue/components/YlfDialog.vue'), 'utf8'),
    mainSource: `import { createApp, h } from 'vue'
import YlfDialog from './components/ui/YlfDialog.vue'
import './styles/ylf-tokens.css'

const App = { render: () => h(YlfDialog, { open: true, title: '确认发布' }, () => 'Registry 验证') }
createApp(App).mount('#app')
`,
  },
]

async function installRegistryItem(
  url: string,
  consumerDir: string,
  visited = new Set<string>(),
  dependencies = new Set<string>(),
  installDependencies = true,
) {
  if (visited.has(url))
    return
  visited.add(url)

  const response = await fetch(url)
  if (!response.ok)
    throw new Error(`Failed to fetch registry item ${url}: HTTP ${response.status}`)

  const payload = await response.json() as {
    $schema?: string
    dependencies?: string[]
    registryDependencies?: string[]
    files?: Array<{ target?: string, content?: string }>
  }
  if (payload.$schema !== REGISTRY_ITEM_SCHEMA || !Array.isArray(payload.files))
    throw new Error(`Invalid registry item payload from ${url}`)

  for (const dependencyUrl of payload.registryDependencies ?? [])
    await installRegistryItem(dependencyUrl, consumerDir, visited, dependencies, false)

  for (const file of payload.files) {
    if (typeof file.target !== 'string' || !file.target.startsWith('~/') || typeof file.content !== 'string')
      throw new Error(`Invalid file entry in registry item ${url}`)

    const destination = resolve(consumerDir, file.target.slice(2))
    const rel = relative(consumerDir, destination)
    if (rel.startsWith('..') || resolve(consumerDir, rel) !== destination)
      throw new Error(`Refusing to write outside consumer directory: ${file.target}`)

    await mkdir(dirname(destination), { recursive: true })
    await writeFile(destination, file.content, 'utf8')
  }

  for (const dependency of payload.dependencies ?? [])
    dependencies.add(dependency)

  if (installDependencies && dependencies.size > 0)
    await run(pnpm, ['add', ...dependencies], consumerDir)
}

try {
  if (server) {
    await new Promise<void>(resolveListening => server.listen(0, '127.0.0.1', resolveListening))
    const { port } = server.address() as AddressInfo
    localRegistryBaseUrl = `http://127.0.0.1:${port}/r`
  }

  const registryBaseUrl = remoteRegistryBaseUrl ?? localRegistryBaseUrl
  if (!registryBaseUrl)
    throw new Error('Registry base URL could not be resolved.')

  for (const definition of consumers) {
    const consumer = await mkdtemp(resolve(tmpdir(), `yunlefun-${definition.item}-`))

    try {
      await mkdir(resolve(consumer, 'src'), { recursive: true })
      await Promise.all([
        writeFile(resolve(consumer, 'package.json'), `${JSON.stringify({
          name: `yunlefun-${definition.item}-consumer`,
          private: true,
          version: '0.0.0',
          type: 'module',
          packageManager: 'pnpm@12.21.0',
          scripts: {
            build: 'vue-tsc --noEmit && vite build',
          },
          dependencies: {
            vue: '^3.5.47',
          },
          devDependencies: {
            '@vitejs/plugin-vue': '^6.1.1',
            'typescript': '6.0.3',
            'vite': '^8.4.3',
            'vue-tsc': '^3.4.1',
          },
        }, null, 2)}\n`),
        writeFile(resolve(consumer, 'index.html'), '<div id="app"></div><script type="module" src="/src/main.ts"></script>\n'),
        writeFile(resolve(consumer, 'pnpm-workspace.yaml'), `allowBuilds:
  '@parcel/watcher': true
  esbuild: true
  vue-demi: true
`),
        writeFile(resolve(consumer, 'tsconfig.json'), `${JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            useDefineForClassFields: true,
            module: 'ESNext',
            moduleResolution: 'Bundler',
            strict: true,
            jsx: 'preserve',
            skipLibCheck: true,
            types: ['vite/client'],
          },
          include: ['src/**/*.ts', 'src/**/*.vue'],
        }, null, 2)}\n`),
        writeFile(resolve(consumer, 'vite.config.ts'), `import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({ plugins: [vue()] })
`),
        writeFile(resolve(consumer, 'src/main.ts'), definition.mainSource),
        // Published agent dependencies predate the CSS alias declaration added for TypeScript 6.
        writeFile(resolve(consumer, 'src/env.d.ts'), 'declare module \'@yunlefun/ui/css\'\n'),
      ])

      await run(pnpm, ['install'], consumer)
      await installRegistryItem(`${registryBaseUrl}/${registryFiles[definition.item]}`, consumer)
      await run(pnpm, ['build'], consumer)

      const installedComponent = await readFile(resolve(consumer, 'src/components/ui', definition.componentFile), 'utf8')
      if (installedComponent !== definition.canonicalComponent)
        throw new Error(`${definition.item} install output differs from the canonical YunLeFun sources.`)
      if (definition.tokens !== false && await readFile(resolve(consumer, 'src/styles/ylf-tokens.css'), 'utf8') !== canonicalTokens)
        throw new Error(`${definition.item} tokens differ from the canonical source.`)
      if (definition.item === 'ylf-button' || definition.item === 'ylf-dialog') {
        const sassInstalled = await readFile(resolve(consumer, 'node_modules/sass/package.json'), 'utf8').then(() => true, () => false)
        if (sassInstalled)
          throw new Error(`${definition.item} should not require sass in consumer node_modules.`)
      }
      for (const file of definition.additionalFiles ?? []) {
        const [installed, canonical] = await Promise.all([
          readFile(resolve(consumer, 'src/components/ui', file), 'utf8'),
          readFile(resolve(root, 'packages/vue/components', file), 'utf8'),
        ])
        if (installed !== canonical)
          throw new Error(`${definition.item}: ${file} differs from the canonical source.`)
      }

      console.log(`${definition.item} URL install and consumer production build passed.`)
    }
    finally {
      await rm(consumer, { force: true, recursive: true })
    }
  }
}
finally {
  if (server)
    await new Promise<void>(resolveClosed => server.close(() => resolveClosed()))
}
