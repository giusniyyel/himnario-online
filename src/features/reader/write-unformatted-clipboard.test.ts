import { writeUnformattedClipboard } from "./write-unformatted-clipboard";

type ClipboardItemRecord = Record<string, Promise<Blob> | Blob>;

class FakeClipboardItem {
  items: ClipboardItemRecord;

  constructor(items: ClipboardItemRecord) {
    this.items = items;
  }
}

async function readClipboardPart(value: Promise<Blob> | Blob) {
  const blob = value instanceof Blob ? value : await value;

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

describe("writeUnformattedClipboard", () => {
  const originalClipboard = navigator.clipboard;
  const originalClipboardItem = globalThis.ClipboardItem;

  afterEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: originalClipboard
    });

    if (originalClipboardItem) {
      Object.defineProperty(globalThis, "ClipboardItem", {
        configurable: true,
        value: originalClipboardItem
      });
    } else {
      Reflect.deleteProperty(globalThis, "ClipboardItem");
    }
  });

  it("writes plain text and left-aligned HTML when ClipboardItem is available", async () => {
    const write = jest.fn().mockResolvedValue(undefined);
    const writeText = jest.fn();

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { write, writeText }
    });
    Object.defineProperty(globalThis, "ClipboardItem", {
      configurable: true,
      value: FakeClipboardItem
    });

    await writeUnformattedClipboard("Estrofa 1\nLínea A");

    expect(write).toHaveBeenCalledTimes(1);
    expect(writeText).not.toHaveBeenCalled();

    const item = write.mock.calls[0][0][0] as FakeClipboardItem;
    const plain = await readClipboardPart(item.items["text/plain"]);
    const html = await readClipboardPart(item.items["text/html"]);

    expect(plain).toBe("Estrofa 1\nLínea A");
    expect(html).toContain("text-align:left");
    expect(html).toContain("white-space:pre-wrap");
    expect(html).toContain("Estrofa 1\nLínea A");
  });

  it("falls back to writeText when ClipboardItem is missing", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText }
    });
    Reflect.deleteProperty(globalThis, "ClipboardItem");

    await writeUnformattedClipboard("Coro\nLínea B");

    expect(writeText).toHaveBeenCalledWith("Coro\nLínea B");
  });

  it("falls back to writeText when write rejects", async () => {
    const write = jest.fn().mockRejectedValue(new Error("html clipboard unsupported"));
    const writeText = jest.fn().mockResolvedValue(undefined);

    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { write, writeText }
    });
    Object.defineProperty(globalThis, "ClipboardItem", {
      configurable: true,
      value: FakeClipboardItem
    });

    await writeUnformattedClipboard("Himno");

    expect(writeText).toHaveBeenCalledWith("Himno");
  });
});
