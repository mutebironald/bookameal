import PropTypes from 'prop-types';
import React from 'react';
import { Card, CardTitle, CardText } from 'reactstrap';
import '../../index.css';

class GetCustomerHistory extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      orders: null
    };
  }

  render() {
    const { orders } = this.state;

    if (!orders || !orders.Orders) {
      return <h2>No orders yet</h2>;
    }

    return (
      <div>
        {orders.Orders.map(order => (
          <div key={order.id}>
            <Card body outline color="success" style={{ width: '28rem', height: '9rem', margin: '10px' }}>
              <CardTitle className="text-center">Order</CardTitle>
              <CardText className="text-center"><strong>Meal:</strong> {order.meal}</CardText>
              <CardText className="text-center"><strong>Time:</strong> {order.order_time}</CardText>
            </Card>
          </div>
        ))}
      </div>
    );
  }
}

GetCustomerHistory.propTypes = {
  userId: PropTypes.string
};

export default GetCustomerHistory;
