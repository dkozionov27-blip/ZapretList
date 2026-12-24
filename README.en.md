![Zapret List](docs/banner.png)

[Русский](README.md) · **English**

# Zapret List — Chrome extension for adding domains to Zapret

Click **Добавить сайт** (Add site) to append domains from the current Chrome tab to an existing `lists/list-general-user.txt` file on Windows. The extension records hostnames without URL paths or query strings and skips duplicate entries.

[**Download the latest release**](https://github.com/dkozionov27-blip/ZapretList/releases/latest) · [Report a bug](https://github.com/dkozionov27-blip/ZapretList/issues/new) · [Version history in Russian](CHANGELOG.md)

![Adding a site and its CDN to the Zapret domain list](docs/demo.gif)

*Illustrative demo with example.org, shown at increased speed. The actual scan takes 10 seconds. The extension interface is in Russian.*

## How it works

The extension reloads the active tab and collects hostnames from its HTTP and HTTPS requests for 10 seconds. You can close the popup. Keep the tab on the same page. The badge shows how many lines were added.

If you open `https://example.org/news?id=10` and the page loads an image from `cdn.example.org`, an empty list will receive these two lines.

```text
example.org
cdn.example.org
```

> [!IMPORTANT]
> Save any unfinished forms before reloading. The extension automatically adds third-party domains, including advertising and analytics services. Requests made after the scan ends may be missed. Back up your list before the first run.

## Install on Windows

1. Download **ZapretList-…-Windows.zip** from [Releases](https://github.com/dkozionov27-blip/ZapretList/releases/latest). Extract it to a permanent folder.
2. Open `chrome://extensions/`, turn on **Developer mode**, click **Load unpacked** and select the folder containing `manifest.json`.
3. Pin the extension. Open a regular website and click the extension icon. Select your existing UTF-8 file named `list-general-user.txt` in the `lists` folder. Reopen the popup if it closes.
4. Click **Добавить сайт** (Add site). Allow file writes and website access when prompted.

## Optional Windows helper

Try direct file access in Chrome first. If your browser lacks a writable file picker, copy the extension ID from the extensions page. Review `install.ps1` and `Bridge.cs`. Open PowerShell in the extracted folder and replace ID below with the 32-letter extension ID.

```powershell
.\install.ps1 -ExtensionId ID
```

The installer uses the .NET Framework 4 compiler on 64-bit Windows. It builds `Bridge.exe` in `%LOCALAPPDATA%\ZapretList` and registers `local.zapretlist` under `HKCU\Software\Google\Chrome\NativeMessagingHosts`. The selection is stored in `selection.txt`. Reinstalling replaces the allowed extension ID.

## Privacy and permissions

Website access lets the extension detect cross-site requests. Collection starts when you click the button and covers one tab. The extension does not upload your domain list. Your browser or the optional helper remembers the file. Chrome may ask for write permission again.

This independent project does not install or restart Zapret.

## Updates and removal

Replace the extension files in the same folder and click **Reload** in Chrome. To uninstall, remove the extension in Chrome. If you installed the helper, remove only its registry key `HKCU\Software\Google\Chrome\NativeMessagingHosts\local.zapretlist` and folder `%LOCALAPPDATA%\ZapretList`. Entries already added to your list remain there.

## Feedback

When [reporting an issue](https://github.com/dkozionov27-blip/ZapretList/issues), include your Windows, Chrome and extension versions, steps to reproduce and the error message. Redact personal file paths, browsing history and list contents.
