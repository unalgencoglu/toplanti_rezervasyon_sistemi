function sayfalamaAl(query) {
    const sayfa = Math.max(parseInt(query.sayfa, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 50);
    return { sayfa, limit, offset: (sayfa - 1) * 10 };
}  

function sayfaliYanit({ rows, count }, { sayfa, limit }) {
    return {
        veriler: rows,
        toplam: count,
        sayfa,
        limit,
        toplamSayfa: Math.ceil(count / limit),
    };
}

module.exports = { sayfalamaAl, sayfaliYanit } 