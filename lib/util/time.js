
/*
* Licensed to the Apache Software Foundation (ASF) under one
* or more contributor license agreements.  See the NOTICE file
* distributed with this work for additional information
* regarding copyright ownership.  The ASF licenses this file
* to you under the Apache License, Version 2.0 (the
* "License"); you may not use this file except in compliance
* with the License.  You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing,
* software distributed under the License is distributed on an
* "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
* KIND, either express or implied.  See the License for the
* specific language governing permissions and limitations
* under the License.
*/


/**
 * AUTO-GENERATED FILE. DO NOT MODIFY.
 */

/*
* Licensed to the Apache Software Foundation (ASF) under one
* or more contributor license agreements.  See the NOTICE file
* distributed with this work for additional information
* regarding copyright ownership.  The ASF licenses this file
* to you under the Apache License, Version 2.0 (the
* "License"); you may not use this file except in compliance
* with the License.  You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing,
* software distributed under the License is distributed on an
* "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
* KIND, either express or implied.  See the License for the
* specific language governing permissions and limitations
* under the License.
*/
import * as zrUtil from 'zrender/lib/core/util.js';
import LRU from 'zrender/lib/core/LRU.js';
import * as numberUtil from './number.js';
import { getDefaultLocaleModel, getLocaleModel, SYSTEM_LANG } from '../core/locale.js';
import Model from '../model/Model.js';
import { getScaleBreakHelper } from '../scale/break.js';
import { deprecateReplaceLog } from './log.js';
export var ONE_SECOND = 1000;
export var ONE_MINUTE = ONE_SECOND * 60;
export var ONE_HOUR = ONE_MINUTE * 60;
export var ONE_DAY = ONE_HOUR * 24;
export var ONE_YEAR = ONE_DAY * 365;
var primaryTimeUnitFormatterMatchers = {
  year: /({yyyy}|{yy})/,
  month: /({MMMM}|{MMM}|{MM}|{M})/,
  day: /({dd}|{d})/,
  hour: /({HH}|{H}|{hh}|{h})/,
  minute: /({mm}|{m})/,
  second: /({ss}|{s})/,
  millisecond: /({SSS}|{S})/
};
var defaultFormatterSeed = {
  year: '{yyyy}',
  month: '{MMM}',
  day: '{d}',
  hour: '{HH}:{mm}',
  minute: '{HH}:{mm}',
  second: '{HH}:{mm}:{ss}',
  millisecond: '{HH}:{mm}:{ss} {SSS}'
};
var defaultFullFormatter = '{yyyy}-{MM}-{dd} {HH}:{mm}:{ss} {SSS}';
var fullDayFormatter = '{yyyy}-{MM}-{dd}';
export var fullLeveledFormatter = {
  year: '{yyyy}',
  month: '{yyyy}-{MM}',
  day: fullDayFormatter,
  hour: fullDayFormatter + ' ' + defaultFormatterSeed.hour,
  minute: fullDayFormatter + ' ' + defaultFormatterSeed.minute,
  second: fullDayFormatter + ' ' + defaultFormatterSeed.second,
  millisecond: defaultFullFormatter
};
// Order must be ensured from big to small.
export var primaryTimeUnits = ['year', 'month', 'day', 'hour', 'minute', 'second', 'millisecond'];
export var timeUnits = ['year', 'half-year', 'quarter', 'month', 'week', 'half-week', 'day', 'half-day', 'quarter-day', 'hour', 'minute', 'second', 'millisecond'];
export function parseTimeAxisLabelFormatter(formatter) {
  // Keep the logic the same with function `leveledFormat`.
  return !zrUtil.isString(formatter) && !zrUtil.isFunction(formatter) ? parseTimeAxisLabelFormatterDictionary(formatter) : formatter;
}
/**
 * The final generated dictionary is like:
 *  generated_dict = {
 *      year: {
 *          year: ['{yyyy}', ...<higher_levels_if_any>]
 *      },
 *      month: {
 *          year: ['{yyyy} {MMM}', ...<higher_levels_if_any>],
 *          month: ['{MMM}', ...<higher_levels_if_any>]
 *      },
 *      day: {
 *          year: ['{yyyy} {MMM} {d}', ...<higher_levels_if_any>],
 *          month: ['{MMM} {d}', ...<higher_levels_if_any>],
 *          day: ['{d}', ...<higher_levels_if_any>]
 *      },
 *      ...
 *  }
 *
 * In echarts option, users can specify the entire dictionary or typically just:
 *  {formatter: {
 *      year: '{yyyy}', // Or an array of leveled templates: `['{yyyy}', '{bold1|{yyyy}}', ...]`,
 *                      // corresponding to `[level0, level1, level2, ...]`.
 *      month: '{MMM}',
 *      day: '{d}',
 *      hour: '{HH}:{mm}',
 *      second: '{HH}:{mm}',
 *      ...
 *  }}
 *  If any time unit is not specified in echarts option, the default template is used,
 *  such as `['{yyyy}', {primary|{yyyy}']`.
 *
 * The `tick.level` is only used to read string from each array, meaning the style type.
 *
 * Let `lowerUnit = getUnitFromValue(tick.value)`.
 * The non-break axis ticks only use `generated_dict[lowerUnit][lowerUnit][level]`.
 * The break axis ticks may use `generated_dict[lowerUnit][upperUnit][level]`, because:
 *  Consider the case: the non-break ticks are `16th, 23th, Feb, 7th, ...`, where `Feb` is in the break
 *  range and pruned by breaks, and the break ends might be in lower time unit than day. e.g., break start
 *  is `Jan 25th 18:00`(in unit `hour`) and break end is `Feb 6th 18:30` (in unit `minute`). Thus the break
 *  label prefers `Jan 25th 18:00` and `Feb 6th 18:30` rather than only `18:00` and `18:30`, otherwise it
 *  causes misleading.
 *  In this case, the tick of the break start and end will both be:
 *      `{level: 1, lowerTimeUnit: 'minute', upperTimeUnit: 'month'}`
 *  And get the final template by `generated_dict[lowerTimeUnit][upperTimeUnit][level]`.
 *  Note that the time unit can not be calculated directly by a single tick value, since the two breaks have
 *  to be at the same time unit to avoid awkward appearance. i.e., `Jan 25th 18:00` is in the time unit "hour"
 *  but we need it to be "minute", following `Feb 6th 18:30`.
 */
function parseTimeAxisLabelFormatterDictionary(dictOption) {
  dictOption = dictOption || {};
  var dict = {};
  // Currently if any template is specified by user, it may contain rich text tag,
  // such as `'{my_bold|{YYYY}}'`, thus we do add highlight style to it.
  // (Note that nested tag (`'{some|{some2|xxx}}'`) in rich text is not supported yet.)
  var canAddHighlight = true;
  zrUtil.each(primaryTimeUnits, function (lowestUnit) {
    canAddHighlight && (canAddHighlight = dictOption[lowestUnit] == null);
  });
  zrUtil.each(primaryTimeUnits, function (lowestUnit, lowestUnitIdx) {
    var upperDictOption = dictOption[lowestUnit];
    dict[lowestUnit] = {};
    var lowerTpl = null;
    for (var upperUnitIdx = lowestUnitIdx; upperUnitIdx >= 0; upperUnitIdx--) {
      var upperUnit = primaryTimeUnits[upperUnitIdx];
      var upperDictItemOption = zrUtil.isObject(upperDictOption) && !zrUtil.isArray(upperDictOption) ? upperDictOption[upperUnit] : upperDictOption;
      var tplArr = void 0;
      if (zrUtil.isArray(upperDictItemOption)) {
        tplArr = upperDictItemOption.slice();
        lowerTpl = tplArr[0] || '';
      } else if (zrUtil.isString(upperDictItemOption)) {
        lowerTpl = upperDictItemOption;
        tplArr = [lowerTpl];
      } else {
        if (lowerTpl == null) {
          lowerTpl = defaultFormatterSeed[lowestUnit];
        }
        // Generate the dict by the rule as follows:
        // If the user specify (or by default):
        //  {formatter: {
        //      year: '{yyyy}',
        //      month: '{MMM}',
        //      day: '{d}',
        //      ...
        //  }}
        // Concat them to make the final dictionary:
        //  {formatter: {
        //      year: {year: ['{yyyy}']},
        //      month: {year: ['{yyyy} {MMM}'], month: ['{MMM}']},
        //      day: {year: ['{yyyy} {MMM} {d}'], month: ['{MMM} {d}'], day: ['{d}']}
        //      ...
        //  }}
        // And then add `{primary|...}` to each array if from default template.
        // This strategy is convinient for user configurating and works for most cases.
        // If bad cases encountered, users can specify the entire dictionary themselves
        // instead of going through this logic.
        else if (!primaryTimeUnitFormatterMatchers[upperUnit].test(lowerTpl)) {
          lowerTpl = dict[upperUnit][upperUnit][0] + " " + lowerTpl;
        }
        tplArr = [lowerTpl];
        if (canAddHighlight) {
          tplArr[1] = "{primary|" + lowerTpl + "}";
        }
      }
      dict[lowestUnit][upperUnit] = tplArr;
    }
  });
  return dict;
}
export function pad(str, len) {
  str += '';
  return '0000'.substr(0, len - str.length) + str;
}
export function getPrimaryTimeUnit(timeUnit) {
  switch (timeUnit) {
    case 'half-year':
    case 'quarter':
      return 'month';
    case 'week':
    case 'half-week':
      return 'day';
    case 'half-day':
    case 'quarter-day':
      return 'hour';
    default:
      // year, minutes, second, milliseconds
      return timeUnit;
  }
}
export function isPrimaryTimeUnit(timeUnit) {
  return timeUnit === getPrimaryTimeUnit(timeUnit);
}
export function getDefaultFormatPrecisionOfInterval(timeUnit) {
  switch (timeUnit) {
    case 'year':
    case 'month':
      return 'day';
    case 'millisecond':
      return 'millisecond';
    default:
      // Also for day, hour, minute, second
      return 'second';
  }
}
export function format(time, template, timeZoneOrUTC, lang) {
  if (process.env.NODE_ENV !== 'production' && typeof timeZoneOrUTC === 'boolean') {
    deprecateReplaceLog('isUTC boolean parameter', 'timeZone string parameter', 'echarts.time.format');
  }
  var date = numberUtil.parseDate(time);
  var timeZone = normalizeTimeZone(timeZoneOrUTC);
  var parts = getTimeZoneParts(date.getTime(), timeZone);
  var y = parts.year;
  var M = parts.month;
  var q = Math.floor((M - 1) / 3) + 1;
  var d = parts.day;
  var e = parts.dayOfWeek;
  var H = parts.hours;
  var h = (H - 1) % 12 + 1;
  var m = parts.minutes;
  var s = parts.seconds;
  var S = parts.milliseconds;
  var a = H >= 12 ? 'pm' : 'am';
  var A = a.toUpperCase();
  var Z = timeZone === 'UTC' ? 'Z' : formatTimeZoneOffset(parts.offsetMinutes, false);
  var ZZ = timeZone === 'UTC' ? 'Z' : formatTimeZoneOffset(parts.offsetMinutes, true);
  var localeModel = lang instanceof Model ? lang : getLocaleModel(lang || SYSTEM_LANG) || getDefaultLocaleModel();
  var timeModel = localeModel.getModel('time');
  var month = timeModel.get('month');
  var monthAbbr = timeModel.get('monthAbbr');
  var dayOfWeek = timeModel.get('dayOfWeek');
  var dayOfWeekAbbr = timeModel.get('dayOfWeekAbbr');
  template = template || '';
  template = zrUtil.stringReplace(template, /{a}/g, a + '');
  template = zrUtil.stringReplace(template, /{A}/g, A + '');
  template = zrUtil.stringReplace(template, /{yyyy}/g, y + '');
  template = zrUtil.stringReplace(template, /{yy}/g, pad(y % 100 + '', 2));
  template = zrUtil.stringReplace(template, /{Q}/g, q + '');
  template = zrUtil.stringReplace(template, /{MMMM}/g, month[M - 1]);
  template = zrUtil.stringReplace(template, /{MMM}/g, monthAbbr[M - 1]);
  template = zrUtil.stringReplace(template, /{MM}/g, pad(M, 2));
  template = zrUtil.stringReplace(template, /{M}/g, M + '');
  template = zrUtil.stringReplace(template, /{dd}/g, pad(d, 2));
  template = zrUtil.stringReplace(template, /{d}/g, d + '');
  template = zrUtil.stringReplace(template, /{eeee}/g, dayOfWeek[e]);
  template = zrUtil.stringReplace(template, /{ee}/g, dayOfWeekAbbr[e]);
  template = zrUtil.stringReplace(template, /{e}/g, e + '');
  template = zrUtil.stringReplace(template, /{HH}/g, pad(H, 2));
  template = zrUtil.stringReplace(template, /{H}/g, H + '');
  template = zrUtil.stringReplace(template, /{hh}/g, pad(h + '', 2));
  template = zrUtil.stringReplace(template, /{h}/g, h + '');
  template = zrUtil.stringReplace(template, /{mm}/g, pad(m, 2));
  template = zrUtil.stringReplace(template, /{m}/g, m + '');
  template = zrUtil.stringReplace(template, /{ss}/g, pad(s, 2));
  template = zrUtil.stringReplace(template, /{s}/g, s + '');
  template = zrUtil.stringReplace(template, /{SSS}/g, pad(S, 3));
  template = zrUtil.stringReplace(template, /{S}/g, S + '');
  template = zrUtil.stringReplace(template, /{ZZ}/g, ZZ);
  template = zrUtil.stringReplace(template, /{Z}/g, Z);
  return template;
}
function formatTimeZoneOffset(offsetMinutes, padded) {
  if (!offsetMinutes) {
    return padded ? '+00:00' : '+0';
  }
  var sign = offsetMinutes < 0 ? '-' : '+';
  var absoluteOffset = Math.abs(offsetMinutes);
  var hours = Math.floor(absoluteOffset / 60);
  var minutes = absoluteOffset % 60;
  return sign + (padded ? pad(hours, 2) : hours) + (padded || minutes ? ':' + pad(minutes, 2) : '');
}
export function leveledFormat(tick, idx, formatter, lang, timeZoneOrUTC) {
  if (process.env.NODE_ENV !== 'production' && typeof timeZoneOrUTC === 'boolean') {
    deprecateReplaceLog('isUTC boolean parameter', 'timeZone string parameter', 'leveledFormat');
  }
  var timeZone = normalizeTimeZone(timeZoneOrUTC);
  var template = null;
  if (zrUtil.isString(formatter)) {
    // Single formatter for all units at all levels
    template = formatter;
  } else if (zrUtil.isFunction(formatter)) {
    var extra = {
      time: tick.time,
      level: tick.time ? tick.time.level : 0
    };
    var scaleBreakHelper = getScaleBreakHelper();
    if (scaleBreakHelper) {
      scaleBreakHelper.makeAxisLabelFormatterParamBreak(extra, tick["break"]);
    }
    template = formatter(tick.value, idx, extra);
  } else {
    var tickTime = tick.time;
    if (tickTime) {
      var leveledTplArr = formatter[tickTime.lowerTimeUnit][tickTime.upperTimeUnit];
      template = leveledTplArr[Math.min(tickTime.level, leveledTplArr.length - 1)] || '';
    } else {
      // tick may be from customTicks or timeline therefore no tick.time.
      var unit = getUnitFromValue(tick.value, timeZone);
      template = formatter[unit][unit][0];
    }
  }
  return format(new Date(tick.value), template, timeZone, lang);
}
export function getUnitFromValue(value, timeZoneOrUTC) {
  if (process.env.NODE_ENV !== 'production' && typeof timeZoneOrUTC === 'boolean') {
    deprecateReplaceLog('isUTC boolean parameter', 'timeZone string parameter', 'getUnitFromValue');
  }
  var date = numberUtil.parseDate(value);
  var parts = getTimeZoneParts(date.getTime(), normalizeTimeZone(timeZoneOrUTC));
  var M = parts.month;
  var d = parts.day;
  var h = parts.hours;
  var m = parts.minutes;
  var s = parts.seconds;
  var S = parts.milliseconds;
  var isSecond = S === 0;
  var isMinute = isSecond && s === 0;
  var isHour = isMinute && m === 0;
  var isDay = isHour && h === 0;
  var isMonth = isDay && d === 1;
  var isYear = isMonth && M === 1;
  if (isYear) {
    return 'year';
  } else if (isMonth) {
    return 'month';
  } else if (isDay) {
    return 'day';
  } else if (isHour) {
    return 'hour';
  } else if (isMinute) {
    return 'minute';
  } else if (isSecond) {
    return 'second';
  } else {
    return 'millisecond';
  }
}
export function roundTime(date, timeUnit, timeZoneOrUTC) {
  if (process.env.NODE_ENV !== 'production' && typeof timeZoneOrUTC === 'boolean') {
    deprecateReplaceLog('isUTC boolean parameter', 'timeZone string parameter', 'echarts.time.roundTime');
  }
  date.setTime(roundTimeInTimeZone(date.getTime(), timeUnit, normalizeTimeZone(timeZoneOrUTC)));
  return date;
}
function normalizeTimeZone(timeZoneOrUTC) {
  return typeof timeZoneOrUTC === 'string' ? timeZoneOrUTC : timeZoneOrUTC ? 'UTC' : getSystemTimeZone();
}
/**
 * @deprecated Use `getTimeZoneParts` to read values in a specific time zone.
 */
export function fullYearGetterName(isUTC) {
  return isUTC ? 'getUTCFullYear' : 'getFullYear';
}
/**
 * @deprecated Use `getTimeZoneParts` to read values in a specific time zone.
 */
export function monthGetterName(isUTC) {
  return isUTC ? 'getUTCMonth' : 'getMonth';
}
/**
 * @deprecated Use `getTimeZoneParts` to read values in a specific time zone.
 */
export function dateGetterName(isUTC) {
  return isUTC ? 'getUTCDate' : 'getDate';
}
/**
 * @deprecated Use `getTimeZoneParts` to read values in a specific time zone.
 */
export function hoursGetterName(isUTC) {
  return isUTC ? 'getUTCHours' : 'getHours';
}
/**
 * @deprecated Use `getTimeZoneParts` to read values in a specific time zone.
 */
export function minutesGetterName(isUTC) {
  return isUTC ? 'getUTCMinutes' : 'getMinutes';
}
/**
 * @deprecated Use `getTimeZoneParts` to read values in a specific time zone.
 */
export function secondsGetterName(isUTC) {
  return isUTC ? 'getUTCSeconds' : 'getSeconds';
}
/**
 * @deprecated Use `getTimeZoneParts` to read values in a specific time zone.
 */
export function millisecondsGetterName(isUTC) {
  return isUTC ? 'getUTCMilliseconds' : 'getMilliseconds';
}
/**
 * @deprecated Use time-zone-aware utilities instead of selecting a local/UTC `Date` setter.
 */
export function fullYearSetterName(isUTC) {
  return isUTC ? 'setUTCFullYear' : 'setFullYear';
}
/**
 * @deprecated Use time-zone-aware utilities instead of selecting a local/UTC `Date` setter.
 */
export function monthSetterName(isUTC) {
  return isUTC ? 'setUTCMonth' : 'setMonth';
}
/**
 * @deprecated Use time-zone-aware utilities instead of selecting a local/UTC `Date` setter.
 */
export function dateSetterName(isUTC) {
  return isUTC ? 'setUTCDate' : 'setDate';
}
/**
 * @deprecated Use time-zone-aware utilities instead of selecting a local/UTC `Date` setter.
 */
export function hoursSetterName(isUTC) {
  return isUTC ? 'setUTCHours' : 'setHours';
}
/**
 * @deprecated Use time-zone-aware utilities instead of selecting a local/UTC `Date` setter.
 */
export function minutesSetterName(isUTC) {
  return isUTC ? 'setUTCMinutes' : 'setMinutes';
}
/**
 * @deprecated Use time-zone-aware utilities instead of selecting a local/UTC `Date` setter.
 */
export function secondsSetterName(isUTC) {
  return isUTC ? 'setUTCSeconds' : 'setSeconds';
}
/**
 * @deprecated Use time-zone-aware utilities instead of selecting a local/UTC `Date` setter.
 */
export function millisecondsSetterName(isUTC) {
  return isUTC ? 'setUTCMilliseconds' : 'setMilliseconds';
}
// Required for IANA time zones. Legacy environments can provide an Intl polyfill.
// eslint-disable-next-line no-restricted-globals
var intl = Intl;
var MINUTES_PER_DAY = ONE_DAY / ONE_MINUTE;
var TIME_ZONE_FORMATTER_CACHE_SIZE = 32;
var TIME_ZONE_DAY_CACHE_SIZE = 4 * 1024;
var formatterCache = new LRU(TIME_ZONE_FORMATTER_CACHE_SIZE);
var timeZoneDayCache = new LRU(TIME_ZONE_DAY_CACHE_SIZE);
var systemTimeZone;
function getFormatter(timeZone) {
  var cacheKey = 'timeZone:' + timeZone;
  var formatter = formatterCache.get(cacheKey);
  if (!formatter) {
    try {
      formatter = new intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
        timeZone: timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        // Use 00-23 so midnight is represented as hour 00.
        hourCycle: 'h23'
      });
    } catch (err) {
      throw new Error("Invalid time zone: " + timeZone);
    }
    formatterCache.put(cacheKey, formatter);
  }
  return formatter;
}
function makeUTCTimestamp(parts) {
  var date = new Date(0);
  date.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  date.setUTCHours(parts.hours, parts.minutes, parts.seconds, parts.milliseconds);
  return date.getTime();
}
function getUTCParts(timestamp) {
  var date = new Date(timestamp);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    dayOfWeek: date.getUTCDay(),
    hours: date.getUTCHours(),
    minutes: date.getUTCMinutes(),
    seconds: date.getUTCSeconds(),
    milliseconds: date.getUTCMilliseconds(),
    offsetMinutes: 0
  };
}
function getLocalParts(timestamp) {
  var date = new Date(timestamp);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    dayOfWeek: date.getDay(),
    hours: date.getHours(),
    minutes: date.getMinutes(),
    seconds: date.getSeconds(),
    milliseconds: date.getMilliseconds(),
    offsetMinutes: -date.getTimezoneOffset()
  };
}
function getFormattedTimeZoneParts(timestamp, timeZone) {
  var values = {};
  var parts = getFormatter(timeZone).formatToParts(timestamp);
  for (var i = 0; i < parts.length; i++) {
    var part = parts[i];
    if (part.type !== 'literal') {
      values[part.type] = +part.value;
    }
  }
  var hours = values.hour;
  if (hours === 24) {
    hours = 0;
  }
  return {
    year: values.year,
    month: values.month,
    day: values.day,
    hours: hours,
    minutes: values.minute,
    seconds: values.second,
    // Offset probes and transition searches deliberately use minute precision.
    milliseconds: 0
  };
}
function getRawTimeZoneOffset(timestamp, timeZone) {
  var offset = makeUTCTimestamp(getFormattedTimeZoneParts(timestamp, timeZone)) - timestamp;
  return Math.round(offset / ONE_MINUTE) * ONE_MINUTE;
}
function getTimeZoneDayCacheKey(timeZone, dayIndex) {
  return timeZone + '\0' + dayIndex;
}
function findTransitionTimestamp(dayStart, timeZone, offsetBefore) {
  // Time-zone offsets and modern IANA transitions use minute precision.
  var leftMinute = 0;
  var rightMinute = MINUTES_PER_DAY;
  while (rightMinute - leftMinute > 1) {
    var middleMinute = Math.floor((leftMinute + rightMinute) / 2);
    if (getRawTimeZoneOffset(dayStart + middleMinute * ONE_MINUTE, timeZone) === offsetBefore) {
      leftMinute = middleMinute;
    } else {
      rightMinute = middleMinute;
    }
  }
  return dayStart + rightMinute * ONE_MINUTE;
}
function getTimeZoneDayInfo(timestamp, timeZone) {
  var dayIndex = Math.floor(timestamp / ONE_DAY);
  var cacheKey = getTimeZoneDayCacheKey(timeZone, dayIndex);
  var dayInfo = timeZoneDayCache.get(cacheKey);
  if (!dayInfo) {
    var previousDay = timeZoneDayCache.get(getTimeZoneDayCacheKey(timeZone, dayIndex - 1));
    var nextDay = timeZoneDayCache.get(getTimeZoneDayCacheKey(timeZone, dayIndex + 1));
    var offsetBefore = previousDay ? previousDay.offsetAfter : getRawTimeZoneOffset(dayIndex * ONE_DAY, timeZone);
    var offsetAfter = nextDay ? nextDay.offsetBefore : getRawTimeZoneOffset((dayIndex + 1) * ONE_DAY, timeZone);
    dayInfo = {
      offsetBefore: offsetBefore,
      offsetAfter: offsetAfter
    };
    // IANA transitions are separated by more than one day. Comparing UTC
    // day boundaries therefore identifies the only possible transition in
    // this day, without scanning every minute.
    if (offsetBefore !== offsetAfter) {
      dayInfo.transitionTimestamp = findTransitionTimestamp(dayIndex * ONE_DAY, timeZone, offsetBefore);
    }
    timeZoneDayCache.put(cacheKey, dayInfo);
  }
  return dayInfo;
}
export function getSystemTimeZone() {
  return systemTimeZone || (systemTimeZone = new intl.DateTimeFormat().resolvedOptions().timeZone);
}
export function validateTimeZone(timeZone) {
  if (timeZone !== 'UTC' && timeZone !== getSystemTimeZone()) {
    getFormatter(timeZone);
  }
  return timeZone;
}
export function getTimeZoneParts(timestamp, timeZone) {
  if (timeZone === 'UTC') {
    return getUTCParts(timestamp);
  }
  if (timeZone === getSystemTimeZone()) {
    return getLocalParts(timestamp);
  }
  var offset = getTimeZoneOffset(timestamp, timeZone);
  var parts = getUTCParts(timestamp + offset);
  parts.offsetMinutes = offset / ONE_MINUTE;
  return parts;
}
function getTimeZoneOffset(timestamp, timeZone) {
  if (timeZone === 'UTC') {
    return 0;
  }
  if (timeZone === getSystemTimeZone()) {
    return -new Date(timestamp).getTimezoneOffset() * ONE_MINUTE;
  }
  var dayInfo = getTimeZoneDayInfo(timestamp, timeZone);
  return dayInfo.transitionTimestamp == null || timestamp < dayInfo.transitionTimestamp ? dayInfo.offsetBefore : dayInfo.offsetAfter;
}
function makeTimeZoneDate(parts, timeZone, preferredOffsetMinutes) {
  if (timeZone === 'UTC') {
    return makeUTCTimestamp(parts);
  }
  var isSystemTimeZone = timeZone === getSystemTimeZone();
  var timestamp;
  if (preferredOffsetMinutes != null) {
    timestamp = makeUTCTimestamp(parts);
    var preferredOffset = preferredOffsetMinutes * ONE_MINUTE;
    var preferredTimestamp = timestamp - preferredOffset;
    if (getTimeZoneOffset(preferredTimestamp, timeZone) === preferredOffset) {
      return preferredTimestamp;
    }
  }
  if (isSystemTimeZone) {
    var date = new Date(0);
    date.setFullYear(parts.year, parts.month - 1, parts.day);
    date.setHours(parts.hours, parts.minutes, parts.seconds, parts.milliseconds);
    return date.getTime();
  }
  if (preferredOffsetMinutes == null) {
    timestamp = makeUTCTimestamp(parts);
  }
  var probeDistance = 3 * ONE_DAY;
  var offsets = [getTimeZoneOffset(timestamp - probeDistance, timeZone), getTimeZoneOffset(timestamp, timeZone), getTimeZoneOffset(timestamp + probeDistance, timeZone)];
  var uniqueOffsets = [];
  for (var i = 0; i < offsets.length; i++) {
    if (zrUtil.indexOf(uniqueOffsets, offsets[i]) < 0) {
      uniqueOffsets.push(offsets[i]);
    }
  }
  var validTimestamp = Infinity;
  var laterTimestamp = Infinity;
  var laterDifference = Infinity;
  var earlierTimestamp = -Infinity;
  var earlierDifference = -Infinity;
  for (var i = 0; i < uniqueOffsets.length; i++) {
    var assumedOffset = uniqueOffsets[i];
    var candidate = timestamp - assumedOffset;
    var candidateOffset = getTimeZoneOffset(candidate, timeZone);
    if (candidateOffset === assumedOffset) {
      // Compatible disambiguation chooses the earlier instant in a fold.
      validTimestamp = Math.min(validTimestamp, candidate);
      continue;
    }
    var difference = candidateOffset - assumedOffset;
    if (difference > 0 && difference < laterDifference) {
      laterDifference = difference;
      laterTimestamp = candidate;
    } else if (difference < 0 && difference > earlierDifference) {
      earlierDifference = difference;
      earlierTimestamp = candidate;
    }
  }
  if (validTimestamp !== Infinity) {
    return validTimestamp;
  }
  // Compatible disambiguation moves a nonexistent wall time forward by the gap.
  if (laterTimestamp !== Infinity) {
    return laterTimestamp;
  }
  if (earlierTimestamp !== -Infinity) {
    return earlierTimestamp;
  }
  throw new Error("Unable to resolve time in time zone " + timeZone + ".");
}
function roundTimeInTimeZone(timestamp, timeUnit, timeZone) {
  if (timeZone === 'UTC') {
    var date = new Date(timestamp);
    switch (timeUnit) {
      case 'year':
        date.setUTCMonth(0);
      case 'month':
        date.setUTCDate(1);
      case 'day':
        date.setUTCHours(0);
      case 'hour':
        date.setUTCMinutes(0);
      case 'minute':
        date.setUTCSeconds(0);
      case 'second':
        date.setUTCMilliseconds(0);
    }
    return date.getTime();
  }
  var parts = getTimeZoneParts(timestamp, timeZone);
  switch (timeUnit) {
    case 'year':
      parts.month = 1;
    case 'month':
      parts.day = 1;
    case 'day':
      parts.hours = 0;
    case 'hour':
      parts.minutes = 0;
    case 'minute':
      parts.seconds = 0;
    case 'second':
      parts.milliseconds = 0;
  }
  return makeTimeZoneDate(parts, timeZone, parts.offsetMinutes);
}
export function addTimeInTimeZone(timestamp, timeUnit, amount, timeZone) {
  switch (timeUnit) {
    case 'hour':
      return timestamp + amount * ONE_HOUR;
    case 'minute':
      return timestamp + amount * ONE_MINUTE;
    case 'second':
      return timestamp + amount * ONE_SECOND;
    case 'millisecond':
      return timestamp + amount;
  }
  var parts = getTimeZoneParts(timestamp, timeZone);
  var date = new Date(makeUTCTimestamp(parts));
  switch (timeUnit) {
    case 'year':
      date.setUTCFullYear(date.getUTCFullYear() + amount);
      break;
    case 'month':
      date.setUTCMonth(date.getUTCMonth() + amount);
      break;
    case 'day':
      date.setUTCDate(date.getUTCDate() + amount);
      break;
  }
  var normalized = getUTCParts(date.getTime());
  return makeTimeZoneDate(normalized, timeZone, parts.offsetMinutes);
}