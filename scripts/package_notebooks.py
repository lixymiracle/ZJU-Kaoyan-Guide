"""Package only the published exercises and the CSV used in lesson 02."""
import io
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "data/python.json").read_text(encoding="utf-8"))
folder = root / "site/public/downloads"
readme = """# 从车辆工程开始学 Python

""" + data["intro"] + """

## 第一次使用

安装 Python 3，建议 3.12。下载地址 https://www.python.org/downloads/
先把压缩包解压。在解压后的文件夹里打开终端，按系统选择一组命令，每次输入一行。
第一次安装依赖需要网络。请保留 CSV 和四份 ipynb 在同一目录。

Windows 命令提示符（cmd）

    py -3 -m venv .venv
    .venv\\Scripts\\activate.bat
    python -m pip install -r requirements.txt
    python -m jupyterlab

macOS 或 Linux 终端

    python3 -m venv .venv
    source .venv/bin/activate
    python -m pip install -r requirements.txt
    python -m jupyterlab

下次只需在同一文件夹执行激活环境和启动 JupyterLab 这两行。
浏览器打开后，双击左侧 01 开头的文件。单击第一格，按 Shift + Enter 运行并移到下一格。
""" + data["tip"] + """
做完后按 Ctrl + S 或 Command + S 保存。回到终端按 Ctrl + C，按提示关闭服务。
Jupyter 安装说明 https://jupyter.org/install

## 练习顺序和自检

"""
for e in data["exercises"]:
    readme += f'- {e["file"]}　{e["name"]}（{e["time"]} 分钟）\n  {e["task"]}{e["check"]}\n'
readme += """
02 优先读取随包的 top10-history.csv，缺少文件时用内置快照。表中缺失值保留为空。
03 和 04 是简化仿真。01 的温度分界为假设值。所有参数仅用于教学。
外部教材与方向路线见 https://lixymiracle.github.io/ZJU-Kaoyan-Guide/#/home/python
"""
contents = {"README.md": readme.encode("utf-8"), "requirements.txt": b"jupyterlab\npandas\nmatplotlib\n"}
for file in ["top10-history.csv"] + [e["file"] for e in data["exercises"]]:
    contents[file] = (folder / file).read_bytes()

# Use fixed metadata and stored entries to keep identical bytes across platforms.
buf = io.BytesIO()
with ZipFile(buf, mode="w") as pack:
    for name, payload in contents.items():
        entry = ZipInfo(name)
        entry.create_system = 3
        entry.external_attr = 0o100644 << 16
        pack.writestr(entry, payload)
target = folder / data["bundle"]
if not target.exists() or target.read_bytes() != buf.getvalue():
    target.write_bytes(buf.getvalue())
