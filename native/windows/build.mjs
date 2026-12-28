// Run from a Developer Command Prompt (VS Build Tools + .NET Framework 4.8),
// or macOS with Mono/Roslyn. No WebView2 Runtime is needed for compilation.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(dirname(fileURLToPath(import.meta.url)));
const windows = process.platform === 'win32';
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'inherit' });
const stage = '.build/Horologium';
const version = '1.0.4443.33';
const sha256 = 'a570cb0767db31c525040c4f889aa32cedbd71ff92d5fc2e0e98b85f9530d44b';
const archive = '.build/webview.zip';
mkdirSync(stage, { recursive: true });
if (!existsSync(archive))
  run('curl', '-fsSLo', archive, 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/' +
      version + '/microsoft.web.webview2.' + version + '.nupkg');
if (createHash('sha256').update(readFileSync(archive)).digest('hex') !== sha256)
  throw new Error('Unexpected WebView2 SDK checksum');
if (windows) run('powershell.exe', '-NoProfile', '-Command',
  'Expand-Archive -Force .build/webview.zip .build/webview');
else run('unzip', '-oq', archive, '-d', '.build/webview');

function stageFile(src, dst) {
  const target = join(stage, dst);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(src, target);
}
// The exact definitions of .NET Framework 4.8. Without them the compiler reads the libraries of the computer it runs on: those of
// Mono have methods that Windows lacks, and the program then stops there at its first call (MissingMethodException).
const api = process.env.NETFX_API ?? (windows
  ? join(process.env['ProgramFiles(x86)'], 'Reference Assemblies/Microsoft/Framework/.NETFramework/v4.8')
  : '/Library/Frameworks/Mono.framework/Versions/Current/lib/mono/4.8-api');
const framework = ['-noconfig', '-nostdlib+', ...['mscorlib', 'System', 'System.Core', 'System.Xml', 'System.Xml.Linq', 'System.Runtime.Serialization',
  'System.IO.Compression', 'System.Drawing', 'System.Windows.Forms'].map((name) => '-r:' + join(api, name + '.dll'))];
// The options and their texts, from the registry that the page uses too.
run(process.execPath, '../mac/schema.mjs', resolve(stage, 'options.json'));
const flags = [...framework, '-nologo', '-optimize+', '-deterministic', '-warnaserror+', 'Contract.cs', 'Options.cs'];
const test = '.build/tests.exe';
run('csc', ...flags, '-out:' + test, 'Tests.cs', 'Install.cs', 'Dismissal.cs');
if (windows) run(resolve(test), resolve(stage, 'options.json'));
else run('mono', test, resolve(stage, 'options.json'));

const references = ['Core', 'WinForms'].map(name => {
  const file = 'Microsoft.Web.WebView2.' + name + '.dll';
  stageFile('.build/webview/lib/net462/' + file, file);
  return '-r:' + stage + '/' + file;
});
// Twice: .scr for Windows, .exe for the Start menu, as some computers have no association for .scr files.
for (const name of ['Horologium.scr', 'Horologium.exe']) {
  run('csc', ...flags, ...references,
    '-target:winexe', '-platform:anycpu', '-win32manifest:host.manifest',
    '-out:' + stage + '/' + name, 'Host.cs', 'SettingsForm.cs', 'Dismissal.cs', 'Journal.cs', 'Placeholder.cs');
  stageFile('Horologium.scr.config', name + '.config');
}
for (const arch of ['x64', 'arm64', 'x86']) {
  const file = 'runtimes/win-' + arch + '/native/WebView2Loader.dll';
  stageFile('.build/webview/' + file, file);
}
for (const file of ['LICENSE.txt', 'NOTICE.txt'])
  stageFile('.build/webview/' + file, 'WebView2-' + file);
for (const file of ['LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md', 'THIRD_PARTY_NOTICES.it.md'])
  stageFile('../../' + file, file);
stageFile('README.md', 'README.txt');
stageFile('../../dist-saver/index.html', 'index.html');
process.chdir('.build');
if (windows) run('powershell.exe', '-NoProfile', '-Command',
  'Compress-Archive -Force Horologium Horologium-Windows.zip');
else run('zip', '-q', '-FS', '-r', 'Horologium-Windows.zip', 'Horologium');
process.chdir('..');
run('csc', ...framework, '-nologo', '-optimize+', '-deterministic', '-warnaserror+', '-target:winexe',
  '-platform:anycpu', '-win32manifest:host.manifest',
  '-resource:.build/Horologium-Windows.zip,Payload',
  '-out:.build/Horologium-Setup.exe', 'Setup.cs', 'Install.cs');
console.log(resolve('.build/Horologium-Windows.zip'), resolve('.build/Horologium-Setup.exe'));
