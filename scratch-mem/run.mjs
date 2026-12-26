import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const here = import.meta.dirname
const { PAGES, OUT, TEXTS = 'plain,mixed,emoji', ROUNDS = '7', DEVICE } = process.env
const ENGINES = ['old', 'new', 'old2', 'mid']
const sh = (command, args) => execFileSync(command, args, { encoding: 'utf8' }).trim()
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const app = path.join(OUT, 'mem.app')
const contents = DEVICE ? app : path.join(app, 'Contents')
const bin = DEVICE ? app : path.join(contents, 'MacOS')
const resources = DEVICE ? app : path.join(contents, 'Resources')
fs.mkdirSync(bin, { recursive: true })
fs.mkdirSync(resources, { recursive: true })
fs.copyFileSync(path.join(here, DEVICE ? 'ios-main.swift' : 'mac-main.swift'), path.join(OUT, 'main.swift'))
const target = `${process.arch === 'arm64' ? 'arm64' : 'x86_64'}-apple-${DEVICE ? 'ios16.0-simulator' : 'macos14.0'}`
sh('xcrun', ['-sdk', DEVICE ? 'iphonesimulator' : 'macosx', 'swiftc', '-swift-version', '5', '-O', '-target', target, path.join(OUT, 'main.swift'), path.join(here, 'Mem.swift'), '-o', path.join(bin, 'webglcheck')])
fs.copyFileSync(path.join(here, 'Info.plist'), path.join(contents, 'Info.plist'))
for (const file of ['hooks.js', 'driver.js']) {
  fs.copyFileSync(path.join(here, file), path.join(resources, file))
}
for (const engine of ENGINES) {
  fs.copyFileSync(path.join(PAGES, `${engine}.html`), path.join(resources, `${engine}.html`))
}
sh('codesign', ['-s', '-', '--force', app])
if (DEVICE) {
  sh('xcrun', ['simctl', 'install', DEVICE, app])
}
for (let round = 0; round < Number(ROUNDS); round++) {
  for (const text of TEXTS.split(',')) {
    const dir = path.join(OUT, 'r', `${text}-${round}`)
    fs.mkdirSync(dir, { recursive: true })
    const order = ENGINES.map((_, index) => ENGINES[(index + round) % 4])
    const args = [order.join(','), text, dir]
    const child = DEVICE
      ? sh('xcrun', ['simctl', 'launch', '--terminate-running-process', DEVICE, 'scratch.webglcheck', ...args]) && null
      : spawn(path.join(bin, 'webglcheck'), args, { stdio: 'inherit' })
    const end = Date.now() + 10 * 60e3
    while (Date.now() < end && fs.readdirSync(dir).length < 4) {
      await sleep(1000)
    }
    console.log(new Date().toISOString(), text, round, order.join(), fs.readdirSync(dir).join())
    child?.kill()
    await sleep(2000)
  }
}
