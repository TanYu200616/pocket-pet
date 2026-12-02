# Pocket Pet PWA（iPhone 网页桌宠）

## iPhone 安装步骤
PWA 必须部署在 HTTPS 网站，不能直接从 ZIP 或本地文件安装。
1. Safari 打开 https://github.com 并登录/注册。
2. 新建公开仓库 `pocket-pet`。
3. 解压 ZIP，将全部文件和 `icons` 文件夹上传到仓库根目录。
4. 仓库 Settings → Pages → Build and deployment，选择 Deploy from a branch。
5. Branch 选 `main`，目录选 `/ (root)`，保存。
6. 等待 GitHub Pages 发布，打开它提供的 HTTPS 地址。
7. iPhone Safari 点分享 → 添加到主屏幕 → 添加。
8. 首次在线打开后资源会缓存，之后可离线使用。

## 功能
抚摸、喂食、玩耍、休息；饱腹/快乐/精力/亲密度/等级；改名字；本机保存；离线缓存。

## 限制
这是 SVG 渐变绘制的 2D 原型，不是真正实时 3D 模型。PWA 不能悬浮在其他 App 上，也不能提供完整原生 iOS Widget。存档保存在当前浏览器；清除 Safari 网站数据可能清除存档。

## 后续原生化
玩法验证后，用 SwiftUI + RealityKit 重做宠物互动，并用 WidgetKit 添加桌面组件。正式上架前需要机型测试、隐私政策、商店素材和审核资料。
