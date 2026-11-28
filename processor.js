// Modly process extension: mesh -> .blend (via Blender headless)
// CATATAN: bentuk export/signature di bawah ini meniru node bawaan Modly
// (input.filePath, params, context.workspaceDir -> { outputPath }) dan
// belum diverifikasi untuk extension eksternal. Cocokkan dengan extension
// process lain jika Modly menolak atau tidak memanggilnya.

const { execFile } = require('child_process')
const path = require('path')
const fs = require('fs')

function findBlender(paramPath) {
  if (paramPath && fs.existsSync(paramPath)) return paramPath
  const envPath = process.env.BLENDER_PATH
  if (envPath && fs.existsSync(envPath)) return envPath

  if (process.platform === 'win32') {
    const base = 'C:\\Program Files\\Blender Foundation'
    if (fs.existsSync(base)) {
      const dirs = fs.readdirSync(base)
        .filter((d) => d.startsWith('Blender '))
        .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
      for (const d of dirs) {
        const p = path.join(base, d, 'blender.exe')
        if (fs.existsSync(p)) return p
      }
    }
  } else if (process.platform === 'darwin') {
    const p = '/Applications/Blender.app/Contents/MacOS/Blender'
    if (fs.existsSync(p)) return p
  }
  return 'blender' // fallback: harus ada di PATH
}

function runBlender(exe, args) {
  return new Promise((resolve, reject) => {
    execFile(exe, args, { maxBuffer: 10 * 1024 * 1024, timeout: 120000 }, (err, stdout, stderr) => {
      if (err) return reject(new Error(`Blender gagal: ${stderr || stdout || err.message}`))
      resolve()
    })
  })
}

module.exports = async function handler(input, params = {}, context = {}) {
  if (!input || !input.filePath) {
    throw new Error('export-blend: input.filePath is required')
  }

  const workspace = context.workspaceDir || path.dirname(input.filePath)
  const exportsDir = path.join(workspace, 'Exports')
  fs.mkdirSync(exportsDir, { recursive: true })
  const blendPath = path.join(exportsDir, `export-${Date.now()}.blend`)

  const blenderExe = findBlender(params.blender_path)
  await runBlender(blenderExe, [
    '--background',
    '--factory-startup',
    '--python', path.join(__dirname, 'blender', 'mesh_to_blend.py'),
    '--', input.filePath, blendPath,
  ])

  if (!fs.existsSync(blendPath)) {
    throw new Error('export-blend: file .blend tidak terbentuk')
  }

  // Teruskan mesh asli agar node berikutnya (mis. Add to Scene) tetap jalan.
  return { outputPath: input.filePath, blendPath }
}
