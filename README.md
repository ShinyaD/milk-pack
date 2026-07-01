# Milk Pack

Three.js作品を静的サイトとして公開するためのフォルダです。

## GitHub Pagesで公開する手順

1. GitHubで新しいリポジトリを作成します。
2. このフォルダ内のファイルをすべてリポジトリへアップロードします。
3. GitHubのリポジトリ画面で `Settings` → `Pages` を開きます。
4. `Build and deployment` の `Source` を `Deploy from a branch` にします。
5. `Branch` を `main`、フォルダを `/root` にして保存します。
6. 数分後に表示されるURLを開くと作品を見られます。

## 含まれているファイル

- `index.html`
- `main.js`
- `MILK.jpg`
- `audience.mp4`
- `HappyMILK.mp3`
- `vendor/three.module.js`
- `vendor/three.core.js`
- `vendor/OrbitControls.js`

`index.html` と `main.js` は、公開先でも動くようにローカルの絶対パスではなく相対パスで読み込む形に整理済みです。
