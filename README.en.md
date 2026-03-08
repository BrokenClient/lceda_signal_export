<!--
 * @author: BC
 * @date: 26/03/06
 * @lastEditTime: 26/03/09
 * @description:
 * @note:
 * @version: 0.1.0
-->
# Signal Export for JLCEDA Pro

[中文](./README.md) [English](./README.en.md)

A signal-connection export extension for schematic workflows in JLCEDA / EasyEDA Pro.

The plugin focuses on one core capability: after selecting multiple components in a schematic, it quickly analyzes the shared-net connections between them and displays the result in an iframe panel in either list or table format.

## Usage

### 1. Open the entry

![alt text](images/use.gif)

In the schematic editor header menu, choose:

```text
Signal Export -> Export Connections
```

### 2. Select components

Select two or more regular components in the schematic first, then run the export command.

### 3. View the result

![alt text](images/table.png)

The export result opens in an iframe panel with two pages:

- `Signal Connections`: shows only the result text box
- `Ignored Networks`: configures ignored nets and output style

### 4. Filter networks

![alt text](images/ignore.png)

In the `Ignored Networks` page, you can enter the network names to ignore.

New lines, spaces, and commas are all supported as separators.

All user-specified ignored networks are shown above the input box:

- Green: the network exists in the current result
- Yellow: the network does not exist in the current result

## Output Formats

### List Style

Suitable for quick browsing and directly copying into IM or Markdown documents.

![alt text](images/list.png)

### Table Style

The table style automatically pads each column width so the Markdown table `|` characters align cleanly.
It is suitable for checking the corresponding pins of multiple components on the same net.

![alt text](images/table.png)
