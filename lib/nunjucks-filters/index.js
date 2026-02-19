import { formatDate } from './format-date.js'
import { formatNhsNumber } from './format-nhs-number.js'
import { formatPhoneNumber } from './format-phone-number.js'
import { formatPostcode } from './format-postcode.js'
import { formatTime, formatTime24Hour } from './format-time.js'
import { log } from './log.js'
import { startsWith } from './starts-with.js'
import { unslugify } from './unslugify.js'

/**
 * @param {Environment} nunjucksEnv
 */
export function addAll(nunjucksEnv) {
  nunjucksEnv.addFilter('formatDate', formatDate)
  nunjucksEnv.addFilter('formatNhsNumber', formatNhsNumber)
  nunjucksEnv.addFilter('formatPhoneNumber', formatPhoneNumber)
  nunjucksEnv.addFilter('formatPostcode', formatPostcode)
  nunjucksEnv.addFilter('formatTime', formatTime)
  nunjucksEnv.addFilter('formatTime24Hour', formatTime24Hour)
  nunjucksEnv.addFilter('log', log)
  nunjucksEnv.addFilter('startsWith', startsWith)
  nunjucksEnv.addFilter('unslugify', unslugify)

  return nunjucksEnv
}

export {
  formatDate,
  formatNhsNumber,
  formatPhoneNumber,
  formatPostcode,
  formatTime,
  formatTime24Hour,
  log,
  startsWith,
  unslugify
}

/**
 * @import { Environment } from 'nunjucks'
 */
