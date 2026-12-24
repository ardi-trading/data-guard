let tick = 24
controls(select('Feed', 'Corrupted|Pristine') + play() + button('Reset', () => tick = 1) + button('Snapshot', () => download(data[idx('Feed')].slice(0, tick).map(x => x.row))))

function step() {
    tick = Math.min(tick + 1, data[idx('Feed')].length)
}

function render() {
    const rows = data[idx('Feed')].slice(0, tick),
        issues = rows.flatMap(x => x.flags)
    view(stats({
            'Received': rows.length,
            'Flagged rows': rows.filter(x => x.flags.length).length,
            'Issues': issues.length,
            'Rules hit': new Set(issues).size
        }) +
        panel('Receipt sequence • select an event', rows.map(x => button(String(x.seq), () => tick = x.seq + 1, x.flags.length ? 'bad' : '')).join('')) +
        panel('Raw events • as-of matches by receipt ID', table(['ID', 'Event', 'UTC seconds', 'Values', 'Checks', 'Quote', 'Candle'], rows.reverse().map(x => [x.seq, x.row.kind, x.utc ?? '—', x.row.values.join(' / '), x.flags.join(', ') || '·', x.links.quote ?? '', x.links.candle ?? '']))))
}
render()
