import { Component } from 'preact';

// كل شاشة فيها renderVals() ترجع القيم، والقالب يرسمها
export class DCLogic extends Component {
  render() {
    return this.template(this.renderVals());
  }
}
