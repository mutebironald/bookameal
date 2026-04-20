import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import updateMealRequest from '../../actions/updateMealRequest';
import UpdateMealForm from './UpdateMealForm';

export class UpdateMealPage extends Component {
  render() {
    return (
      <div className="row">
        <div className="col-md-4 col-md-offset-4">
          <UpdateMealForm updateMealRequest={this.props.updateMealRequest} />
        </div>
      </div>
    );
  }
}

UpdateMealPage.propTypes = {
  updateMealRequest: PropTypes.func.isRequired
};

export default connect(null, { updateMealRequest })(UpdateMealPage);
