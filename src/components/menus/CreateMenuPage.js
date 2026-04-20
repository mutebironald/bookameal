import React, { Component } from 'react';
import CreateMenu from './CreateMenu';

export class CreateMenuPage extends Component {
  render() {
    return (
      <div className="row">
        <div className="col-md-4 col-md-offset-4">
          <CreateMenu />
        </div>
      </div>
    );
  }
}

export default CreateMenuPage;
