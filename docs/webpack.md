## Webpack 核心架构与原理

Webpack 的核心架构模型是一个**事件驱动的流式管道**，其底层基于 [Tapable](https://github.com/webpack/tapable) 库实现的发布-订阅模式。你可以将 Webpack 的打包过程类比为一条**汽车装配线**。

---

### 1. 核心架构：Compiler 与 Compilation

Webpack 运行时有两个最核心的对象：

#### **Compiler（工厂总管）**

- **生命周期**：贯穿整个 Webpack 进程（从启动到结束）。
- **职责**：保存完整的 Webpack 配置（options, loaders, plugins），负责流程调度但不直接处理构建。
- **比喻**：整个工厂的厂长，启动/重启生产线。

#### **Compilation（一次生产流程）**

- **生命周期**：每次构建（或在 Watch 模式下每次变更）都会创建一个新的 Compilation。
- **职责**：实际“干活”的地方，包括当前模块资源、生成资源、变更文件等。
- **比喻**：这是某一批次的生产任务单。

---

### 2. 打包流程（The Pipeline）

Webpack 的构建流程主要分为三个阶段：

#### **（1）初始化 Initialization**
- 读取配置，初始化 Compiler。
- 加载所有插件，并执行它们的 `apply` 方法，此时插件会在 Compiler 的生命周期钩子上注册事件。

#### **（2）构建/编译 Make / Compile**  <br> *Loader 的主场*
- 从 entry 出发，解析文件依赖。
- 调用 Loader 转译模块（如 TS ➔ JS、SCSS ➔ CSS）。
- 递归解析依赖，生成模块依赖图（Module Graph）。

#### **（3）生成 Seal / Emit**  <br> *Plugin 的主场*
- 根据 Module Graph，将多个模块组装成 Chunk（代码块）。
- 将 Chunk 转换为最终的资源文件（Assets）。
- 插件介入：可以修改输出、注入环境变量、压缩代码、提取 CSS 等。
- 最后输出到文件系统。

---

### 3. Loader 与 Plugin 的角色对比

- 你可以将两者分别理解为“翻译官”（Loader）和“特种兵/魔法师”（Plugin）。

#### **Loader（翻译官）**

- **职责**：单一文件的转换。
- **作用域**：文件加载阶段。
- **工作模式**：纯函数（Function）；输入源文件内容，输出转换后的 JS 代码。
- **为何需要**：Webpack 只原生支持 JS 和 JSON，Loader 负责把其他类型如 TS、SCSS 转换为 JS。
- **例子**：
  - `sass-loader`：“我只把 SCSS 文本变成 CSS 文本。”
  - `ts-loader`：“我只把 TS 文本变成 JS 文本。”

#### **Plugin（特种兵/魔法师）**

- **职责**：可介入构建流程任意阶段，执行更广泛的任务。
- **作用域**：Webpack 的整个生命周期（包括 Compiler 和 Compilation 的所有钩子）。
- **工作模式**：类（Class），通过监听 Webpack 的事件（Hooks）来行动。
- **为何需要**：Loader 做不到的，诸如打包优化、资源管理、环境变量注入等。
- **例子**：
  - `HtmlWebpackPlugin`：“等你们都打包完了（emit 钩子），给我文件列表，我自动生成一个 `index.html` 并注入资源。”
  - `MiniCssExtractPlugin`：“在 Chunk 生成时，把 CSS 模块抓出来，单独存成一个文件。”
  - `CleanWebpackPlugin`：“新的编译开始前（emit 之前），我去把 dist 目录删干净。”

---

### 总结

- **Webpack** 是一个基于**事件流**的编译器。
- **Tapable** 是它的“神经系统”，负责事件发布与订阅。
- **Loader** 是**模块转换器** ，负责将“非 JS”转换为 JS。
- **Plugin** 是**扩展器**，可在构建的各个阶段“切入”自定义逻辑，丰富或优化构建结果。