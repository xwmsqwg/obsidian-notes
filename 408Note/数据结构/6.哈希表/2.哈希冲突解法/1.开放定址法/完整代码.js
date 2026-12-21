const folder = "6.哈希表/2.哈希冲突解法/1.开放定址法";
function readBlocks(source)
{
    return (source ?? "").replace(/\r\n/g, "\n").split("```c\n").slice(1)
        .map(part => part.split("```")[0].trim());
}

const common = readBlocks(await dv.io.load(dv.currentFilePath));
for (const [index, name] of [[1, "线性探测"], [2, "平方探测"]])
{
    const local = readBlocks(await dv.io.load(folder + "/" + index + "." + name + "/2." + name + "实现.md"));
    if (common.length !== 5 || local.length !== 1)
    {
        dv.paragraph(name + "代码块数量有变化，请按上方顺序手动组合。");
        continue;
    }

    const source = [common[0], local[0], ...common.slice(1)].join("\n\n") + "\n";
    const button = dv.container.createEl("button", { text: "复制" + name + "完整代码" });
    const details = dv.container.createEl("details");
    details.createEl("summary", { text: "展开" + name + "完整代码" });
    details.createEl("pre").createEl("code", { text: source, cls: "language-c" });
    button.onclick = async () =>
    {
        try
        {
            await navigator.clipboard.writeText(source);
            button.textContent = "已复制" + name + "完整代码";
        }
        catch
        {
            details.open = true;
            button.textContent = "复制失败，请手动复制下方代码";
        }
    };
}
