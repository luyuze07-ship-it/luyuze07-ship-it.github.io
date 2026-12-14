import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkPublicFiles } from './public-files.mjs';

const root = realpathSync(fileURLToPath(new URL('../', import.meta.url)));
const directories = ['content', 'scripts', 'assets', 'blog', 'projects', 'about', 'experience', 'honors', 'lab', 'resume', 'test'];
const files = [
  'index.html', '404.html', 'feed.xml', 'sitemap.xml', '.gitignore', '.nojekyll', 'README.md',
  'package.json', 'package-lock.json', '一键更新.command', '本地预览.command'
];

function run(command, args, message, capture = false) {
  const result = spawnSync(command, args, {
    cwd: root, encoding: 'utf8', stdio: ['inherit', capture ? 'pipe' : 'inherit', 'inherit']
  });
  if (result.error?.code === 'ENOENT') throw new Error(`找不到 ${command}，请先安装后再试。`);
  if (result.status !== 0) throw new Error(message);
  return result.stdout;
}

const git = (...args) => run('git', args, '无法读取 Git 仓库，请在站点仓库中运行。', true);

function checkStaged() {
  const staged = git('diff', '--cached', '--name-only', '--no-renames', '-z').split('\0').filter(Boolean);
  const others = staged.filter(path =>
    !files.includes(path) && !directories.some(dir => path.startsWith(dir + '/'))
  );
  if (others.length) {
    throw new Error(`以下非站点文件已暂存，请先单独处理它们，再重新发布。\n${others.join('\n')}`);
  }
  return staged.length;
}

try {
  if (realpathSync(git('rev-parse', '--show-toplevel').trim()) !== root) {
    throw new Error('当前站点目录并非 Git 仓库根目录，已停止发布。');
  }
  if (git('branch', '--show-current').trim() !== 'main') {
    throw new Error('仅从 main 分支发布。请先保存改动并切换到 main。');
  }
  if (!git('remote').split('\n').includes('origin')) {
    throw new Error('缺少名为 origin 的远程仓库，请先关联 GitHub Pages 仓库。');
  }
  checkStaged();
  run('npm', ['run', 'build'], '站点构建失败，请检查上面的错误并修正后再试。');
  const { honors } = await import('./portfolio.mjs');

  // 整个目录被删掉时，也要提交其中已跟踪文件的删除记录。
  const paths = [...directories, ...files];
  const tracked = git('ls-files', '-z', '--', ...paths).split('\0');
  const targets = paths.filter(path =>
    existsSync(root + '/' + path) || tracked.some(file => file === path || file.startsWith(path + '/'))
  );
  const incoming = git('ls-files', '-z', '--others', '--exclude-standard', '--', ...targets).split('\0').filter(Boolean);
  checkPublicFiles(incoming, honors);
  if (targets.length) {
    run('git', ['add', '-A', '--', ...targets], '暂存站点文件失败，请检查上面的 Git 提示。');
  }
  if (checkStaged()) {
    const changes = git('diff', '--cached', '--diff-filter=ACMRT', '--name-only', '-z').split('\0').filter(Boolean);
    checkPublicFiles(changes, honors);
    run('git', ['commit', '-m', '更新个人主页、学习笔记和项目'],
      '提交失败。若 Git 缺少作者信息，请在本仓库配置 git config user.name "你的名字" 和 git config user.email "你的邮箱"。');
  } else {
    console.log('站点文件没有变化，继续同步本地提交。');
  }
  run('git', ['push', 'origin', 'main'],
    '推送失败，本地提交已保留。请检查网络、GitHub 写入权限和 Git 登录状态。HTTPS 登录可使用个人访问令牌。若远端有新提交，请先合并并确认改动，再重新发布。');
  console.log('已推送至 origin/main。GitHub Pages 完成部署后即可看到更新。');
} catch (error) {
  console.error(`\n发布未完成。\n${error.message}`);
  process.exitCode = 1;
}
