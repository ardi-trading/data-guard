let tick = 24,
    selected = null
controls(select('Feed', 'Corrupted|Pristine|Two instruments') + play() + button('Reset', () => (selected = null, tick = 1)) + button('Snapshot', () => download(data[idx('Feed')].slice(0, tick).map(x => x.row))))

by('Feed').onchange = () => {
    selected = null
};

function step() {
    selected = null;
    tick = Math.min(tick + 1, data[idx('Feed')].length)
}

function render() {
    const rows = data[idx('Feed')].slice(0, tick),
        issues = rows.flatMap(x => x.flags)
    const event = rows[selected] || rows.at(-1)
    const describe = {
        'invalid quote': 'The bid is above the ask or a price is not positive. This quote cannot be used.',
        'gap': 'A minute is missing from the sequence seen so far. A late arrival may explain it.',
        'duplicate': 'This event type and time appeared earlier.',
        'OHLC': 'The candle high or low contradicts its opening or closing price.',
        'timezone': 'The timestamp does not specify the required UTC offset.',
        'metadata': 'Instrument or tick size changed.',
        'missing timestamp': 'Time cannot be established.',
        'out of order': 'A later event time arrived first.',
        'stale quote': 'The last eligible bid and ask are missing or too old.',
        'stale candle': 'No recent valid candle was available.'
    }
    const explain = event.flags.map(k => '<p class="warn">' + k + ' — ' + describe[k] + '</p>').join('') || '<p>No rule fired for this record.</p>'
    const joins = Object.entries(event.links).map(([name, j]) => '<p>' + name + ' → ' + (j == null ? 'none' : '#' + j + ' · ' + (event.utc - rows[j].utc) + ' seconds old') + '</p>').join('')
    const detail = panel('#' + event.seq + ' · ' + event.row.instrument + ' / ' + event.row.kind, explain + joins + '<pre>' + escapeText(JSON.stringify(event.row, null, 2)) + '</pre>')
    view(stats({
            'Received': rows.length,
            'Flagged rows': rows.filter(x => x.flags.length).length,
            'Issues': issues.length,
            'Rules hit': new Set(issues).size
        }) +
        grid(panel('Receipt sequence • select an event', rows.map(x => button(String(x.seq), () => selected = x.seq, (x.flags.length ? 'bad' : '') + (x === event ? ' chosen' : ''))).join('') + '<p>Choose Two instruments to mix two feeds. Record 7 has a broken price. Trade 11 uses an earlier quote for ALT, never a price from SIM. Red records need review. Select any number to examine the original message without rewinding. A trade can only use prices already received at or before its own time.</p>') + detail) +
        panel('Raw events • as-of matches by receipt ID', table(['ID', 'Symbol', 'Event', 'UTC seconds', 'Values', 'Checks', 'Quote', 'Candle'], rows.reverse().map(x => [x.seq, x.row.instrument, x.row.kind, x.utc ?? '—', x.row.values.join(' / '), x.flags.join(', ') || '·', x.links.quote ?? '', x.links.candle ?? '']))))
}
render()
