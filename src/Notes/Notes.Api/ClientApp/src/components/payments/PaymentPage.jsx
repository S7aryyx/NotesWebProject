import { formatDate } from "../../services/api";

export default function PaymentPage({ access, paymentMessage, busy, loadAccess, createPayment }) {
  return (
    <main className="payment-page">
      <header className="simple-header">
        <a href="/">← К заметкам</a>
        <strong>Notes / Доступ</strong>
      </header>

      <section className="payment-wrap">
        <p className="eyebrow">AI ACCESS</p>
        <h1>Доступ к AI-анализу</h1>
        <p className="muted">Выберите подходящий вариант доступа.</p>

        <div className="access-status">
          <div>
            <span className="muted">Текущий статус</span>
            <strong>
              {access?.hasLifetimeAccess ? "Постоянный доступ"
                : access?.hasAiAccess ? "Подписка активна" : "Доступ не оплачен"}
            </strong>
            {access?.subscriptionUntil && !access?.hasLifetimeAccess && (
              <small>Действует до {formatDate(access.subscriptionUntil)}</small>
            )}
          </div>
          <button className="secondary" onClick={loadAccess}>Обновить статус</button>
        </div>

        <div className="plans">
          <article className="plan">
            <span className="plan-label">30 ДНЕЙ</span>
            <h2>Месячный доступ</h2>
            <strong className="price">349 ₽</strong>
            <p className="muted">Доступ к AI-анализу на 30 дней.</p>
            <button className="primary full" disabled={busy}
              onClick={() => createPayment("monthly")}>Оплатить подписку</button>
          </article>

          <article className="plan featured">
            <span className="plan-label">БЕЗ СРОКА</span>
            <h2>Постоянный доступ</h2>
            <strong className="price">4 999 ₽</strong>
            <p className="muted">Единоразовая покупка постоянного доступа.</p>
            <button className="primary full" disabled={busy}
              onClick={() => createPayment("lifetime")}>Купить доступ</button>
          </article>
        </div>

        {paymentMessage && <div className="notice">{paymentMessage}</div>}
        <p className="fine-print">
          После оплаты вернитесь в приложение. Статус обновится после подтверждения платежа сервером ЮKassa.
        </p>
      </section>
    </main>
  );
}
