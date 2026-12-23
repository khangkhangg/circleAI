import { afterEach, expect, test } from 'bun:test'
import { setLanguage } from '@/features/circleai/i18n'
import { buildNumber, displayKitName } from './kitNames'

afterEach(() => setLanguage('en'))

test('kit names follow the language, other names stay as stored', () => {
  setLanguage('vi')
  expect(['In QA', 'verified', 'Bug', 'Sev3', ' Found in build ', 'Test', 'Production'].map(displayKitName)).toEqual(['Đang kiểm thử', 'Đã xác nhận', 'Lỗi', 'Mức 3', 'Phát hiện ở bản dựng', 'Kiểm thử', 'Môi trường thật'])
  expect(['Todo', 'Done', 'Blocked'].map(displayKitName)).toEqual(['Todo', 'Done', 'Blocked'])
  setLanguage('en')
  expect(['In QA', 'Sev1'].map(displayKitName)).toEqual(['In QA', 'Sev1'])
})

test('buildNumber drops a leading build word', () => {
  expect(['build 118', 'Build 118', ' 118 ', '2.4.1'].map(buildNumber)).toEqual(['118', '118', '118', '2.4.1'])
})
