import { transformSync } from '@babel/core'

// Runs component files through the React Compiler, as the production build does (vite.config.ts), so that
// bugs the compiler exposes (reads hoisted out of handlers) also fail in tests. Set REACT_COMPILER=0 to skip.
if (process.env.REACT_COMPILER !== '0') {
  Bun.plugin({
    name: 'react-compiler',
    setup(build) {
      build.onLoad({ filter: /[\\/]src[\\/].*\.tsx$/ }, async ({ path }) => {
        const code = await Bun.file(path).text()
        if (/\.test\.tsx$/.test(path) || !/\b(?:[A-Z]|use[A-Z0-9])/.test(code)) return { contents: code, loader: 'tsx' }
        const out = transformSync(code, {
          filename: path,
          babelrc: false,
          configFile: false,
          sourceType: 'module',
          parserOpts: { plugins: ['jsx', 'typescript'] },
          plugins: ['babel-plugin-react-compiler'],
        })
        return { contents: out?.code ?? code, loader: 'tsx' }
      })
    },
  })
}
