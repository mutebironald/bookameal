import React from 'react';
import instance from '../../actions/instance';

export class GetOrderHistory extends React.Component {
  constructor(props) {
    super(props);
    this.state = { orders: null };
  }

  componentDidMount() {
    instance.get('/api/v1/orders/users')
      .then(res => this.setState({ orders: res.data }))
      .catch(() => {});
  }

  render() {
    const { orders } = this.state;
    const list = orders && orders.Orders ? orders.Orders : [];

    if (!orders) {
      return <p style={{ color: 'var(--gray-400)', textAlign: 'center' }}>Loading...</p>;
    }

    if (list.length === 0) {
      return (
        <div className="empty-state" style={{ padding: '32px 20px' }}>
          <p>You haven't placed any orders yet.</p>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {list.map((order, i) => (
          <div key={i} style={{
            background: 'var(--gray-50)',
            border: '1px solid var(--gray-200)',
            borderRadius: 'var(--radius-sm)',
            padding: '14px 16px'
          }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--gray-800)' }}>{order.meal}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <span style={{ fontSize: 13, color: 'var(--gray-400)' }}>{order.order_time}</span>
              <span style={{ fontWeight: 700, color: 'var(--green)' }}>UGX {order.price}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }
}

export default GetOrderHistory;
