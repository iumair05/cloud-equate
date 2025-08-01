import { faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { CloudOptionsModel } from 'entities/models';
import { t } from 'i18next';
import { Card, Form, OverlayTrigger, Popover } from 'react-bootstrap';

type CloudOptionsFormProps = {
   options: CloudOptionsModel;
   handleOptionChange: Function;
}

export default function CloudOptionsForm({ options, handleOptionChange }: CloudOptionsFormProps) {
   return (
      <>
             <div className='options-container'>
               <Form.Check
                  label={'Filter to supported DR Sites'}
                  checked={options.shadowInstance}
                  onChange={(e) => handleOptionChange({ shadowInstance: e.target.checked })}
               />
               <OverlayTrigger
                  trigger={['hover', 'focus']}
                  overlay={
                     <Popover>
                        <Popover.Header as='h3'></Popover.Header>
                        <Popover.Body>
                           {/* A shadow (SHD) system can be used by SUM during system maintenance (or update) parallel to the existing ABAP system. */}
                        </Popover.Body>
                     </Popover>
                  }
               >
                  <span>
                     <FontAwesomeIcon
                        icon={faInfoCircle}
                        style={{
                           cursor: "pointer",
                           marginLeft: "4px",
                           color: "#236ee8"
                        }}
                     />
                  </span>
               </OverlayTrigger>
            </div> 
            <div className='options-container'>
               <Form.Check
                  label={t("pages.reports.cloudVendor.optionsLabel.includeDR")}
                  checked={options.includeDR}
                  onChange={(e) => handleOptionChange({ includeDR: e.target.checked })}
               />
               <OverlayTrigger
                  trigger={['hover', 'focus']}
                  overlay={
                     <Popover>
                        <Popover.Header as='h3'></Popover.Header>
                        <Popover.Body>
                           Include DR Agent Service (RMA), Replication Server Service in Failover Cluster like the following reference screen.
                        </Popover.Body>
                     </Popover>
                  }
               >
                  <span>
                     <FontAwesomeIcon
                        icon={faInfoCircle}
                        style={{
                           cursor: "pointer",
                           marginLeft: "4px",
                           color: "#236ee8"
                        }}
                     />
                  </span>
               </OverlayTrigger>
            </div>
      </>
   );

};
