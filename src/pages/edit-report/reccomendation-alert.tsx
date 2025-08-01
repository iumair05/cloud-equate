// import Link from 'next/link'
import { InstanceRecommendation } from 'entities/models/quotation'
import { Region } from 'entities/models/report'
import Alert from 'react-bootstrap/Alert'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from 'router/routes'

type PropTypes = {
  primaryRegion?: Region | null,
  backupRegion?: Region | null,
  recommendation?: InstanceRecommendation | null
}

const RecommendationAlert = ({ primaryRegion, backupRegion, recommendation }: PropTypes) => {
  if (!recommendation) {
    return <></>
  }

  if (primaryRegion && !recommendation.primary) {
    return (
      <Alert variant='danger' className='mt-2'>
        No suitable instance types are available for your selected cloud vendor and <strong>primary region</strong>.<br />
        Please <Link to={APP_ROUTES.CONTACT}>contact us</Link> for assistance in negotiating availability with your cloud vendor.
      </Alert>
    )
  }

  if (backupRegion && !recommendation.backup) {
    return (
      <Alert variant='danger' className='mt-2'>
        No suitable instance types are available for your selected cloud vendor and <strong>backup region</strong>.<br />
        Please <Link to={APP_ROUTES.CONTACT}>contact us</Link> for assistance in negotiating availability with your cloud vendor.
      </Alert>
    )
  }

  return <></>
}

export default RecommendationAlert
