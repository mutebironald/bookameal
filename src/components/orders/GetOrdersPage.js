import PropTypes from 'prop-types';
import React, { Component } from 'react';

class GetOrdersPage extends Component {
  render() {
    const { item } = this.props;
    return (
      <div className="card mt-1">
        <div className="row text-muted">
          <div className="col-md-3 meal-data">
            <strong>Order:</strong> {item.id}
          </div>
          <div className="col-md-5 meal-data">
            <strong>Name:</strong> {item.name}
          </div>
          <div className="col-md-3 p-2">
            <a href="/createOrder" id={item.id} className="btn btn-info btn-sm" role="button">
              Edit Order
            </a>
            <br /><br />
            <button className="btn btn-danger">Delete</button>
          </div>
        </div>
      </div>
    );
  }
}

GetOrdersPage.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number,
    name: PropTypes.string
  }).isRequired
};

export default GetOrdersPage;
