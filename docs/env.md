<!--
 * @author: BC
 * @date: 26/02/15
 * @lastEditTime: 26/02/15
 * @description:
 * @note:
 * @version: 0.1.0
-->
制作 立创EDA/EasyEDA 插件指南

# 什么是扩展 API？

嘉立创 EDA 专业版扩展 API（下称「扩展 API」）是一套建立在前端的 JS API 接口，用于开发嘉立创 EDA 专业版编辑器的各种自定义功能。简而言之，扩展 API 采用 JavaScript 的基础语法编写源代码，对众多嘉立创 EDA 专业版的功能和算法进行了高度封装，配合完善的 [SDK](./ancillary-projects/pro-api-sdk.html)、[类型约束](./ancillary-projects/pro-api-types.html)，只需要很少的精力就可以完成自定义扩展功能的开发，有效降低开发者和设计者的心智负担。

接下来，你可以前往 [如何开始](./how-to-start.html) 章节，了解如何从零开始安装环境并构建一个自己的嘉立创 EDA 专业版扩展。

如果你是扩展用户，请参阅 [扩展的获取和使用](./user-guide/using-extension.html) 章节。

# 如何开始

在嘉立创 EDA 专业版的扩展引擎当中，所有的扩展都是一个独立的 JavaScript 脚本，运行在其独立的作用域链下。

每个扩展都需要一个 UUID 作为扩展的唯一识别名称，这个 UUID 存在两种情况：

- 扩展已被收录并从嘉立创 EDA 专业版扩展商店中引用，或扩展开发者已为扩展申请了 UUID 并填写了 `extension.json` 的 `uuid` 字段，此时 UUID 为自动生成的 32 位字符串，可以在该扩展对应的扩展商店页面找到它；
- 扩展并未被收录且并未填写 `uuid` 字段，此时 UUID 为扩展开发者在 `extension.json` 中定义的 `name` 字段，请小心使用此字段作为扩展间互相依赖引用的名称，因为其随时可变且可能存在重名。

TIP

如果你使用 pro-api-sdk 进行开发，在你首次执行 `npm run build` 时，将会自动为你生成新的 UUID。

如果你希望手动搭建完整的开发环境，也可以安全地使用 `作为新的扩展的 UUID，这是在你访问当前页面时随机生成的。`


所有的用户扩展都运行在客户端本地，这意味着你可以依据 ECMAScript Next 规范使用 JavaScript 语言来撰写扩展，不过需要注意的是，在主线程中，对于 DOM、外部请求、本地文件系统等浏览器 API 的调用会受到限制，针对于这部分访问的需求，我们会在扩展 API 中提供对应的预定义接口。

## 开发环境

为了方便环境配置，我们提供了 pro-api-sdk，并推荐所有开发者都使用该 SDK 进行开发，本文档也将基于该 SDK 进行讲解。你可以通过以下方式获取并配置 SDK 环境：

### I. 安装 Visual Studio Code

Visual Studio Code 是新手开发最为推荐的 IDE 软件，以下将其简称为 **VSCode**，你可以在它的 官方网站 下载到它。

如若不理解各个版本之间的区别，请下载下图中指示的版本（Windows System Installer x64）：


### II. 安装 Git

Git 是拉取 SDK 所推荐的工具，你可以在它的 官方网站 下载到它。

在官方下载页面的右侧，点击 `Download for Windows` 即可下载：


### III. 安装 Node.js

Node.js 是本地编译 TypeScript 所必要的运行环境软件，你同样可以在它的 官方网站 下载到它。

官方下载页是一个引导式的交互页面，如无特殊需求，按照如下选择即可：

I want `Current` version of Node.js for `Windows` running `x64`

然后点击 `Download Node.js` 按钮下载 Node.js 安装程序。

WARNING

如果你希望使用自定义版本的 Node.js，请确定其版本不低于 `20.5.0`，这是本项目要求的最低版本。

TIP

你可以在控制台输入 `node -v` 来查看你已经安装的 Node.js 版本，如果版本低于 `20.5.0`，请按照上述步骤安装 Node.js。

### IV. 拉取 SDK 仓库到本地

在开始拉取之前，需要首先在自己的本地磁盘内创建一个用于保存所有开发资料的子文件夹。例如，你可以在 `D:` 盘下创建一个名为 `jlceda-extension` 的子文件夹。

WARNING

请尽量不要在路径内包含 `空格` `非 ASCII 字符`，以免在后续操作中引发意外情况。

创建完成后，打开 Windows PowerShell 工具（右键点击 `Windows 徽标键` 并选择 `Windows PowerShell (管理员)` 选项）。在 Windows PowerShell 内导航到刚才创建的文件夹下，本例中为 `D:\jlceda-extension` 文件夹，则执行 `cd "D:\jlceda-extension"`：

TIP

此处的双引号 `""` 为英文半角字符，如果路径内包含 `空格`，则双引号不能省略。

根据你所在的网络环境，执行以下命令之一：

```shell
git clone --depth=1 https://gitee.com/jlceda/pro-api-sdk.git
```

```shell
git clone --depth=1 https://github.com/easyeda/pro-api-sdk.git
```

### V. 获取 VS Code 扩展

首先需要启动 VS Code，并在其内部打开在上一阶段拉取到的项目的文件夹（例如 `D:\jlceda-extension\pro-api-sdk`）。

TIP

你的 VS Code 如果是全新安装的，页面显示语言将为英语，在这步操作中，你可以导航到 `File` -> `Open Folder...`。

然后切换到扩展页面（快捷键 `Ctrl`+`Shift`+`X`），在顶部搜索框搜索并安装以下应用程序：

- `Code Spell Checker` by Street Side Software
- `Prettier` by Prettier
- `ESLint` by Microsoft
- `EditorConfig for VS Code` by EditorConfig

所有的扩展均已在 SDK 内预配并保存在其对应的配置文件内，你不需要对它们进行任何额外的配置，除非你明白自己在做些什么。

## 构建第一个嘉立创 EDA 专业版扩展

### I. 文件列表

SDK 内已经预配了开发环境所有必要的内容，你可以参考以下文件列表以了解各文件的作用：

```
├───.husky 自动脚本目录
├───.vscode VS Code 配置文件目录
│ ├───extensions.json 推荐安装的扩展配置
│ └───settings.json 扩展配置
├───build 扩展包编译目录
│ ├───dist 扩展包编译结果目录
│ └───packaged.ts 编译脚本
├───config ESBuild 配置目录
├───dist 扩展主代码编译结果目录
├───iframe IFrame 内联框架目录
├───images 扩展预览图目录
│ ├───banner.png 扩展条幅展示图
│ └───logo.png 扩展 Logo 图
├───locales 扩展多语言目录
│ ├───en.json 英语语言翻译文件
│ └───zh-Hans.json 简体中文语言翻译文件
├───node_modules NPM 依赖模块目录
├───src 扩展主要源代码目录
├───.edaignore EDA 忽略文件配置
├───.editorconfig 编辑器基础格式配置
├───.eslintrc.js ESLint 自动代码约束配置
├───.gitattributes Git 属性配置
├───.gitignore Git 忽略文件配置
├───.prettierignore Prettier 忽略文件配置
├───.prettierrc.js Prettier 自动格式化配置
├───LICENSE 开源授权协议
├───README.md 项目简介
├───extension.json 嘉立创 EDA 专业版扩展配置
├───package.json NPM 软件包配置
├───package-lock.json NPM 软件包依赖锁定配置
└───tsconfig.json TypeScript 编译配置
```

### II. 扩展配置文件

嘉立创 EDA 专业版扩展包拥有一个自定义配置文件，即 SDK 根目录下的 `extension.json` 文件，这里面的内容会被嘉立创 EDA 专业版完全读取并表现在具体的扩展包展示、运行过程中，以下为该文件的默认内容：

```json
{
  "name": "pro-api-sdk",
  "uuid": "",
  "displayName": "PRO API SDK",
  "description": "嘉立创EDA & EasyEDA 专业版扩展 API 开发工具",
  "version": "1.1.0",
  "publisher": "JLCEDA <support@lceda.cn>",
  "engines": {
    "eda": "^2.3"
  },
  "license": "Apache-2.0",
  "repository": {
    "type": "extension-store",
    "url": ""
  },
  "categories": "Other",
  "keywords": ["SDK"],
  "images": {
    "logo": "./images/logo.png"
  },
  "homepage": "https://pro.lceda.cn",
  "bugs": "https://lceda.cn/page/feedback?originPage=other",
  "activationEvents": {},
  "entry": "./dist/index",
  "dependentExtensions": {},
  "headerMenus": {
    "home": [
      {
        "id": "API SDK",
        "title": "API SDK",
        "menuItems": [
          {
            "id": "About",
            "title": "About...",
            "registerFn": "about"
          }
        ]
      }
    ],
    "sch": [
      {
        "id": "API SDK",
        "title": "API SDK",
        "menuItems": [
          {
            "id": "About",
            "title": "About...",
            "registerFn": "about"
          }
        ]
      }
    ],
    "pcb": [
      {
        "id": "API SDK",
        "title": "API SDK",
        "menuItems": [
          {
            "id": "About",
            "title": "About...",
            "registerFn": "about"
          }
        ]
      }
    ]
  }
}
```

现在，我们仅需要修改其中的几个键值：

| 属性 | 类型 | 描述 |
|---|---|---|
| name | `string` | 扩展名称 |
| displayName | `string` | 展示名称，可以为中文 |
| description | `string` | 描述 |
| publisher | `string` | 发布者 |
| license | `string` | 开源授权协议 |

### III. 初始化环境

初始化环境和启动构建都是非常简单的单个指令，为了执行这些命令，你首先需要启动一个 VS Code 终端：


终端默认将会出现在下方，你可以在终端内执行接下来的所有命令，现在，我们需要初始化 SDK 项目的环境，包括安装所有依赖的库、初始化运行时钩子、以及更多可以自动化完成的事情，你需要在终端执行以下命令：

`npm install`

TIP

位于中国大陆网络环境的用户，在访问 NPM 获取软件包时可能遇到网络连接问题，可以在 `.npmrc` 内取消注释 `registry=https://registry.npmmirror.com`，以从国内镜像拉取软件包。

### IV. 修改代码文件

在 SDK 所提供的默认环境下，你的入口代码文件为 `/src/index.ts`。

如该文件的后缀名一致，我们十分推荐且默认支持使用 TypeScript 编写嘉立创 EDA 专业版扩展，依赖于 TypeScript 提供的类型系统及我们发布的 pro-api-types 类型定义文件，你可以非常方便地获得完善的类型推断和语法提示支持。

INFO

如若你仍然希望使用原生 JavaScript 编写代码，你可以将 `/src/index.ts` 重命名为 `/src/index.js`，并删除内部的所有不符合 JavaScript 语法的内容。

### V. 构建

每次修改代码后，你都应该执行构建操作以获得最新的扩展包，在进行构建之前，你可能需要在 `extension.json` 文件内修改版本号：

| 属性 | 类型 | 描述 |
|---|---|---|
| version | `string` | 语义化版本号 |

然后，在终端执行以下命令以构建扩展包：

`npm run build`

你构建的扩展包将会生成在 `/build/dist/` 目录下。

TIP

构建时将会读取根目录下的 `.edaignore` 文件，该文件控制了在构建时将会被排除在包外的内容，文件语法和 `.gitignore` 一致。

# 调用扩展 API

## 调用方法

嘉立创 EDA 专业版扩展 API 模块下存在许多各司其职的类，所有的 **类** 、**枚举** 、**接口** 、**类型别名** 默认都注册在 `EDA` 基类下，并已实例化为 eda 对象存在于每一个扩展运行时的根作用域中，你可以直接通过 `eda` 对象访问到它。

所有的扩展运行时都会获得一个独立的 `eda` 对象，它不与其他扩展共用。你可以在 调试模式 下在扩展内（或 独立脚本 内）使用以下代码在控制台输出该对象：

`console.log('[DEBUG] eda:', eda);`

标准的扩展 API 调用需要拼接 **eda** + **类实例对象名** + **方法名 / 变量名**。系统内实例化的类对应的对象名称为下划线前三个字母小写的形式，例如：

| 类名 | 类实例对象名 |
|---|---|
| SYS_I18n | sys_I18n |
| SYS_ToastMessage | sys_ToastMessage |

如下示例为调用 `SYS_I18n` 类下的 `text` 方法和 `SYS_ToastMessage` 类下的 `showMessage` 方法：

```typescript
// 注意 sys_I18n 的 sys 为小写，这是因为我们调用的时候需要使用对象名称
eda.sys_ToastMessage.showMessage(eda.sys_I18n.text('Done'), ESYS_ToastMessageType.INFO);
const t: Function = eda.sys_I18n.text; // 将 eda.sys_I18n.text 方法赋值给 t
eda.sys_ToastMessage.showMessage(t('Done'), ESYS_ToastMessageType.INFO); // 这将会与第 2 行得到完全相同的结果
```

## 调试方法

### 进入调试模式

你可以在嘉立创 EDA 专业版编辑器的 URL 内添加 `cll=debug` 参数以进入调试模式：

```
- https://pro.lceda.cn/editor
+ https://pro.lceda.cn/editor?cll=debug
```

然后使用快捷键 `F12` 打开开发人员工具(v2.2.38.3后需要快速按三次F12)，切换到控制台，即可输出调试信息。

TIP

如果你使用的是客户端，可以使用快捷键 `F12` 打开开发人员工具，并在控制台内输入：

`window.location.href = 'https://client/editor?cll=debug';`

即可进入调试模式。

### 使用独立脚本功能调试

在使用扩展 API 接口时，你需要在更改后先行编译，并将编译结果上传到嘉立创 EDA 后才能查看到运行效果。如果有一些逻辑希望拆分出来调试，可以尝试使用独立脚本功能。

入口：顶部菜单 - 设置 - 扩展 - 独立脚本


独立脚本在每次运行时都会获得唯一的、用后即抛的 `eda` 对象，你不用担心它会被前次的运行结果污染运行环境。但请注意，独立脚本内无法调用部分扩展 API 接口，例如 `SYS_IFrame` 等，这是因为它们使用到了扩展软件包或外部交互的特性。

独立脚本的保存功能会将数据存储在浏览器的 LocalStorage 或 IndexedDB 内，一般情况下可以在本地持续保存，但请注意，这始终是不安全的，请自行备份你开发的独立脚本。

# 扩展配置文件

为了定义扩展的属性以及扩展可以调用的各种功能，每个扩展的根目录下都应该拥有一个名为 `extension.json` 的扩展配置文件，它具有以下默认内容：

```json
{
  "name": "pro-api-sdk",
  "uuid": "",
  "displayName": "PRO API SDK",
  "description": "嘉立创EDA & EasyEDA 专业版扩展 API 开发工具",
  "version": "1.1.0",
  "publisher": "JLCEDA <support@lceda.cn>",
  "engines": {
    "eda": "^2.3"
  },
  "license": "Apache-2.0",
  "repository": {
    "type": "extension-store",
    "url": ""
  },
  "categories": "Other",
  "keywords": ["SDK"],
  "images": {
    "logo": "./images/logo.png"
  },
  "homepage": "https://pro.lceda.cn",
  "bugs": "https://lceda.cn/page/feedback?originPage=other",
  "activationEvents": {},
  "entry": "./dist/index",
  "dependentExtensions": {},
  "headerMenus": {
    "home": [
      {
        "id": "API SDK",
        "title": "API SDK",
        "menuItems": [
          {
            "id": "About",
            "title": "About...",
            "registerFn": "about"
          }
        ]
      }
    ],
    "sch": [
      {
        "id": "API SDK",
        "title": "API SDK",
        "menuItems": [
          {
            "id": "About",
            "title": "About...",
            "registerFn": "about"
          }
        ]
      }
    ],
    "pcb": [
      {
        "id": "API SDK",
        "title": "API SDK",
        "menuItems": [
          {
            "id": "About",
            "title": "About...",
            "registerFn": "about"
          }
        ]
      }
    ]
  }
}
```

## name string

扩展名称。仅可包含小写英文字符 `a-z`、数字 `0-9` 与中划线 `-`，长度为 `5-30` 个字符。

## uuid string

UUID。扩展的唯一 ID，仅可包含小写英文字符 `a-z`、数字 `0-9`，长度为 `32` 个字符。

## displayName string

展示名称。

## description string

描述。

## version string

语义化版本号。格式为 `major.minor.patch`。

## publisher string

开发者信息。

## engines Object feature in working

扩展适配引擎。

### engines.eda string feature in working

扩展适配嘉立创 EDA 专业版（线上）版本。

## license string

开源协议。建议前往 Choose a License 为项目选择适配的开源协议。

## repository Object feature in working

扩展源代码仓库信息。

### repository.type string feature in working

源代码仓库类型。可选值为 `extension-store` `git` `mercurial` `svn` `ftp` `github` `gitlab` `gitlab-selfhosted` `gitee` `gitea` `bitbucket` `coding` `gnu-savannah` `gitbucket` `gogs`。

### repository.url string feature in working

源代码仓库 URL。

## categories string | Array<string> feature

扩展分类。可选值为 `System` `Schematic` `Symbol` `PCB` `Footprint` `3DModel` `CBB` `Panel` `PanelLibrary` `DocumentTree` `IntegratedLibrary` `Tool` `Fun` `Other`。

## keywords Array<string> feature

关键词。

## images Object feature

展示图。

### images.logo string

图标。尺寸 `1:1`，PNG/JPEG 格式。

### images.banner string feature

横幅。尺寸 `64:27`，用于扩展商店页面的展示，JPEG 格式。

## homepage string

主页。

## bugs string

漏洞反馈渠道。请填写一个正确的 URI。

## activationEvents Object feature in working

扩展激活方式。

## entry string

入口文件。不建议修改，在 SDK 内已正确定义。

## dependentExtensions Object feature in working

依赖的其他扩展。支持使用扩展商店内扩展的 32 位 UUID（支持自动拉取），或用户自定义的扩展名称（需要手动上传）。

## headerMenus Object

扩展初始化时注册的头部菜单。

当前支持按照以下页面分别配置头部菜单：

```json
{
  "headerMenus": {
    "home": [],
    "blank": [],
    "sch": [],
    "symbol": [],
    "pcb": [],
    "footprint": [],
    "pcbView": [],
    "panel": [],
    "panelView": []
  }
}
```

### headerMenus.*.id string

菜单项 ID。必须唯一。

### headerMenus.*.title string

菜单项标题。

### headerMenus.*.menuItems Object

菜单项子项。最多可以嵌套两层子项。

`menuItems` 与 `registerFn` 冲突，同级项内只允许存在其一。

### headerMenus.*.registerFn string

菜单关联注册方法。此处的方法关联到在本扩展代码内导出的方法，你需要使用 `export` 将指定方法作为 `ES Module` 导出，并将其方法名填写于此处。

`menuItems` 与 `registerFn` 冲突，同级项内只允许存在其一。

# 多语言配置

扩展支持多语言配置，你可以在 `./locales/` 文件夹内创建 `<IANA 语言标签>.json` 文件，该文件会自动关联对应的语言，并在适时调用。

```json
{
  "Enter": "确定",
  "Cancel": "取消"
}
```

```json
{
  "Enter": "Enter",
  "Cancel": "Cancel"
}
```

如果需要获取当前扩展支持的所有语言标签，可以调用 `SYS_I18n.getAllSupportedLanguages()` 方法，它将返回一个字符串数组。

WARNING

需要注意的是，如果你的扩展拥有两种及以上的语言，则必须至少包含 zh-Hans 或 en 的其中一种作为回退语言，否则可能会遇到不可预期的显示错误。

## 在代码内使用多语言

要使用多语言系统在不同语言环境下展示不同的文本，请使用 `SYS_I18n.text()` 方法。

`SYS_I18n.text()` 方法有一个必须的参数 `tag`，对应多语言文件中的键名，通过该键名匹配到的键值即为最终展示的文本。

你可以指定 `namespace` 参数为其他扩展的 `uuid`，以调用其他扩展的多语言配置。

当前嘉立创 EDA 专业版默认只存在少数几种语言支持，而扩展 API 支持大量的额外语言，你可以在扩展内自行使用 `language` 参数为你的扩展适配更多的语言，但你需要自行设计切换语言的逻辑和方法。

在对语言进行翻译的时候，我们很有可能会遇到需要将参数嵌入文本之间的情况，因为各语言的语法不尽相同，参数在语言文本中的位置可能会有很大的变化，你可以使用 `${1}` 格式的占位符表示需要嵌入的参数，并将参数传入 `SYS_I18n.text()` 方法的 `arg` 内，这样，在展示指定文本时，对应的参数将会被嵌入到文本中的指定位置。

TIP

语言优先级：当前显示语言 > 系统默认语言 > 数据集中第一个搜索到的包含该文本标签的语言 > 文本标签(tag)

除了以上步骤外，你可能还需要了解其他 SYS_I18n API 以更自由地使用多语言内容。

# 内联框架支持

在一些应用场景下，扩展希望拥有完全自定义的窗口，它不局限于嘉立创 EDA 提供的弹窗和控件，此时我们提供了使用内联框架构建窗口的方式。

想要使用内联框架，你需要将所有文件保存在扩展的 `/iframe/` 目录中，并使用 SYS_IFrame.openIFrame() 方法加载指定的 `html` 文件作为内联框架的内容。

```typescript
// 此处示例加载扩展 /iframe/ 目录下的 index.html 文件，窗口的高度和宽度均为 500px
eda.sys_IFrame.openIFrame('/iframe/index.html', 500, 500);
```

TIP

文件不保存在 `/iframe/` 目录下也可以被加载和索引，但我们建议将 `/iframe/` 目录作为内联框架文件的存储目录，这样组织文件更加直观。

`htmlFileName` 参数所指代的 URI 从扩展包的根路径起始，你可以使用 `/` 或直接以 `iframe/` 文件夹名称起始。

扩展 API 会自动读取指定的 `html` 文件及其关联的其他文件，但不会继续递归解析，这是我们的安全资源访问规则的限制。

如需在单个扩展内打开多个 IFrame 窗口，请为每个 IFrame 指定 ID。

# 错误处理

## 全局禁用扩展和脚本系统

当遇到由扩展引发的异常导致你无法通过正常途径移除扩展（比如顶部菜单栏数据损坏或被遮罩，或卸载返回错误）时，你可以在嘉立创 EDA 专业版编辑器的 URL 内添加 `safetyMode=true` 参数以全局禁用扩展和脚本系统：

```diff
- https://pro.lceda.cn/editor
+ https://pro.lceda.cn/editor?safetyMode=true
```

TIP

如果你使用的是客户端，可以按三次快捷键 `F12` 打开开发人员工具，并在控制台内输入：

```javascript
window.location.href = 'https://client/editor?safetyMode=true';
```

即可全局禁用扩展和脚本系统。

TIP

如果你希望同时进入调试模式，可以再添加 `cll=debug` 参数：

```diff
- https://pro.lceda.cn/editor?safetyMode=true
+ https://pro.lceda.cn/editor?safetyMode=true&cll=debug
```

## 全局移除所有扩展

DANGER

**这是一个危险操作！** 你的所有已安装扩展和独立脚本将被移除且无法恢复，仅在确定是由扩展引发的严重错误且无法通过常规手段解决时，才应使用此方法。

## 灭霸模式开关

```diff
- https://pro.lceda.cn/editor
+ https://pro.lceda.cn/editor?DANGEROUS_OPERATION_DeleteExtensionStorage=true
```

# 扩展广场

嘉立创 EDA 扩展广场（https://ext.lceda.cn）已正式上线，这是一个为用户提供扩展下载与分享服务的专业平台。

如果你希望学习如何开发扩展，请参阅 如何开始 章节，这里详细地描述了如何从零开始安装开发环境并构建属于您的嘉立创 EDA 专业版扩展组件。

## 发布你的扩展

当你已经完整验证你开发的扩展的功能，并希望将其分享给其它用户时，请访问 嘉立创 EDA 扩展广场，然后点击右上角的 **扩展管理** 按钮：


进入扩展管理页面，该页面支持扩展的上传、发布及版本管理等功能。

点击 **扩展上传** 按钮即可上传您的第一个扩展，上传的扩展需满足以下要求：

- 扩展 `extension.json` 应包含以下属性项：名称（`name`）、唯一标识符（`uuid`）、显示名称（`displayName`）、描述（`description`）、版本（`version`）以及许可证信息（`license`）；
- 至少选择并填写一个或多个符合要求的扩展类型（`categories`）。
- 扩展需提供自定义图标，不得使用 SDK 中提供的默认 `logo`。推荐图标尺寸比例为 `1:1`，格式须为 PNG 或 JPEG，内容需清晰且无侵权风险，文件大小不得超过 `5 MiB`；
- 确保扩展的入口文件（`entry`）存在且有效；
- 不同扩展（具有不同 `uuid`）的 `name` 属性值不得重复；
- 在 `README.md` 文件中详细说明扩展的功能及使用方法；
- 如有必要的话，请在 `CHANGELOG.md` 文件中记录扩展的更新日志；
- 扩展中 **禁止** 包含个人隐私信息，例如电话号码等。

在上传弹窗中选择你编译完成的 `.eext` 文件并上传，首次上传的扩展将会自动创建一个命名空间，后续上传的该扩展（以 `uuid` 识别）的其他版本都将归入该命名空间。

您可以在命名空间的封面查看扩展的名称、描述、版本、安装量、更新时间等信息：


上传扩展后会自动进入审核流程，审核通过后将上架到扩展广场:


等待审核完成后，审核状态将变为 **已通过**。如果出现审核不通过的情况，请及时查看信息通知中的原因，并检查扩展中不符合要求的内容：


审核通过后，其他用户将能够查看您的扩展详情并下载已上传的版本：


您可以查看扩展的详情页面，其中扩展文件中的 `README.md` 和 `CHANGELOG.md` 内容将在此展示：


历史版本中会列出所有已发布的扩展版本：


您可以在评论区留下对扩展的评分和评价：


您还可以在扩展管理页面随时下架扩展的命名空间。此操作不会影响已上传版本的状态，同时，您也可以在版本管理中单独取消发布某个特定版本。

# 接口稳定性

我们维护扩展 API 的首要任务就是高效的抽象和接口稳定性。对于用户来说，扩展不能经常性地无法工作，考虑到当前嘉立创 EDA 是一个快速发展的产品，这一点显得尤其正确且重要。

另一方面，我们还希望在快速提供新功能和保持向后兼容性之间取得适当的平衡，以下是我们打算如何做到这一点。

## API 版本控制

对扩展 API 的更改将会被标识为 `major.minor.patch`。`major` 表示主要版本，`minor` 表示次要版本，`patch` 表示修正。

### 主要版本

INFO

嘉立创 EDA 专业版扩展 API 有自己的发布版本号，它并不等同于嘉立创 EDA 的版本号，一般来说，扩展 API 的主要更新会跟随嘉立创 EDA 的主要版本或次要版本发布。

对现有 API 的更改将作为主要版本提供，这些更改可能会对扩展产生明显的影响，并要求使用到这些 API 的扩展的作者更新其代码。

这包括对 API 本身的更改（例如：删除已经弃用的方法）或对 API 行为的更改。

扩展不会自动升级到这些版本，为了保持现有扩展的工作，嘉立创 EDA 专业版 API 开发团队承诺尽可能地延长已被弃用的方法的生命周期。

### 次要版本

新的 API 接口和错误修复将作为次要版本提供，只要将扩展运行在最新版本的嘉立创 EDA 中，这些新 API 将自动可供扩展使用。

如果 API 存在错误，我们可能会自行决定将错误修复作为次要更新发布，这取决于我们是否觉得某些扩展可能会因修复错误而损坏。虽然 API 行为的任何更改理论上都可能使扩展的工作不正常，但对于扩展作者和我们来说，将每个错误修复视为重大更改将产生很多不必要的额外开销。

### 修正

当我们修复了一个紧急的新问题，对 API 进行了微乎其微的变更，或者甚至只是修改了文档的内容后，我们会发布修正更新。

我们可能在修正更新中以中断的形式更改 API 的 TypeScript 类型定义。在 TypeScript 的世界里，Type 和 Script 是两个不同的东西。因此，对 Type 的更改不会影响现有代码，也不会导致已发布的扩展中断，拥有准确表示 API 最新状态的类型比具有完美的向后兼容性更重要，因为类型易于更新。通常，类型更改仅涉及重命名某些类型。

## 开发阶段的 API

开发阶段的 API 是仅当扩展被设置为开发版本时可用的 API，这允许扩展开发者尝试新的 API，并向嘉立创 EDA 专业版扩展 API 开发团队提供反馈，了解 API 是否满足使用需求，和/或以任何意想不到的方式运行。处于开发阶段的 API 在文档内将会有显著的标识。

# pro-api-sdk

嘉立创EDA & EasyEDA 专业版扩展 API 开发工具

NOTE

详细开发文档请访问：https://prodocs.lceda.cn/cn/api/guide/

## 进入开发

本开发工具组包含了用于开发 嘉立创EDA专业版 扩展包的所有环境和工具，并内置了 Prettier 和 ESLint 的推荐规则。

- 克隆 pro-api-sdk 项目仓库到本地
- Gitee:

```shell
git clone --depth=1 https://gitee.com/jlceda/pro-api-sdk.git
```

- GitHub:

```shell
git clone --depth=1 https://github.com/easyeda/pro-api-sdk.git
```

- 初始化开发环境（安装依赖）

```shell
npm install
```

- 进行些许变更 ...
- 编译扩展包

```shell
npm run build
```

- 在 嘉立创EDA专业版 中安装生成在 `./build/dist/` 下的扩展包

## 开源许可

本开发工具组使用 Apache License 2.0 开源许可协议，你仅可以将 **嘉立创EDA** 、**EasyEDA** 商标信息用于依托于本工具组开发的扩展包的 **功能描述部分** 和 **开源发布的标题部分**。
