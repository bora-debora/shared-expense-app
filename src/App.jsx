import { useState, useEffect } from "react";

const API_URL =
  "https://script.google.com/macros/s/AKfycbziM7LOQms6rbGSR5dgg_-VO_88gU4oVr1IYNhsmSCgDhtGjUwiWj5nzn5wyyPp7PHu9g/exec";

export default function SharedExpenseTracker() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    user: "",
    amount: "",
    place: "",
    date: "",
  });

  // 📌 데이터 불러오기
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setEntries(data.data || []);
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 📌 기록 추가
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.user || !form.amount || !form.place || !form.date) return;

    const body = {
      action: "add",
      user: form.user,
      amount: Number(form.amount),
      place: form.place,
      date: form.date,
    };

    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json", // ⭐ 반드시 있어야 함
      },
      body: JSON.stringify(body),
    });

    const result = await res.json();

    const newEntry = { ...body, id: result.id };
    setEntries([...entries, newEntry]);

    setForm({ user: "", amount: "", place: "", date: "" });
  };

  // 📌 기록 삭제
  const deleteEntry = async (id) => {
    await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json", // ⭐ 삭제도 동일
      },
      body: JSON.stringify({ action: "delete", id }),
    });

    const filtered = entries.filter((e) => e.id !== id);
    setEntries(filtered);
  };

  const getMonth = (d) => new Date(d).getMonth() + 1;
  const currentMonth = new Date().getMonth() + 1;
  const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;

  const currentTotal = entries
    .filter((e) => getMonth(e.date) === currentMonth)
    .reduce((sum, e) => sum + e.amount, 0);

  const previousTotal = entries
    .filter((e) => getMonth(e.date) === previousMonth)
    .reduce((sum, e) => sum + e.amount, 0);

  const userTotals = entries.reduce((acc, cur) => {
    acc[cur.user] = (acc[cur.user] || 0) + cur.amount;
    return acc;
  }, {});

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-center">공용 가계부</h1>

      {loading && (
        <p className="text-center text-gray-500">데이터 불러오는 중...</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 p-4 rounded-2xl shadow">
        <input
          type="text"
          name="user"
          placeholder="사용자 이름"
          value={form.user}
          onChange={handleChange}
          className="w-full p-2 border rounded-xl"
        />

        <input
          type="number"
          name="amount"
          placeholder="사용 금액"
          value={form.amount}
          onChange={handleChange}
          className="w-full p-2 border rounded-xl"
        />

        <input
          type="text"
          name="place"
          placeholder="사용처"
          value={form.place}
          onChange={handleChange}
          className="w-full p-2 border rounded-xl"
        />

        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          className="w-full p-2 border rounded-xl"
        />

        <button className="w-full p-2 bg-blue-500 text-white rounded-xl font-semibold">
          기록하기
        </button>
      </form>

      <div className="p-4 rounded-2xl shadow space-y-2">
        <h2 className="text-xl font-bold">사용자별 합계</h2>
        {Object.entries(userTotals).map(([user, total]) => (
          <p key={user} className="text-lg font-semibold">
            {user}: {total.toLocaleString()} 원
          </p>
        ))}
      </div>

      <div className="p-4 rounded-2xl shadow space-y-2">
        <h2 className="text-xl font-bold">이번 달 사용 금액</h2>
        <p className="text-lg font-semibold">
          {currentTotal.toLocaleString()} 원
        </p>
      </div>

      <div className="p-4 rounded-2xl shadow space-y-2">
        <h2 className="text-xl font-bold">지난 달 사용 금액</h2>
        <p className="text-lg font-semibold">
          {previousTotal.toLocaleString()} 원
        </p>
      </div>

      <div className="p-4 rounded-2xl shadow space-y-4">
        <h2 className="text-xl font-bold">기록 목록</h2>
        {entries.length === 0 && (
          <p className="text-gray-500">기록 없음</p>
        )}

        {entries.map((e) => (
          <div
            key={e.id}
            className="p-3 border rounded-xl flex justify-between items-center"
          >
            <div>
              <p>
                <strong>{e.user}</strong> — {e.amount.toLocaleString()} 원
              </p>
              <p className="text-sm text-gray-600">
                {e.place} | {e.date}
              </p>
            </div>

            <button
              className="text-red-500 font-bold"
              onClick={() => deleteEntry(e.id)}
            >
              삭제
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
