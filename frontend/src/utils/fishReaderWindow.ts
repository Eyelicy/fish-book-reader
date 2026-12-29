import { invokeRaw } from '../api/invoke'
import { isTauriRuntime } from '../api/transport'
import type { Book } from '../types'
import { loadFishBookReaderConfig } from './fishBookReader'
import { isImageBook } from './bookType'

export async function openFishBookReaderWindow(book: Book) {
  if (!isTauriRuntime() || isImageBook(book) || /\.pdf(?:$|[?#])/i.test(book.name || book.bookUrl)) {
    return false
  }
  const config = loadFishBookReaderConfig()
  try {
    await invokeRaw('open_fish_reader_window', {
      book,
      options: {
        rememberWindowSize: config.rememberWindowSize,
        windowBounds: config.windowBounds,
        resizable: config.resizable,
      },
    })
    return true
  } catch (error) {
    // 独立窗任何一步失败都不能留下“主窗已隐藏但没有阅读窗”的状态。
    // 调用方收到 false 后会退回同窗口的 /reader Fish-book 页面。
    console.error('打开 Fish-book 独立阅读窗失败，退回同窗阅读模式', error)
    return false
  }
}
