import { gql } from "@apollo/client";

export const GET_INSTANCE_COMPARE_RECOMMENDATION = gql`
  query GetInstanceCompareRecommendations($input: CompareInstanceParams) {
    getInstanceCompareRecommendations(input: $input) {
      aws {
        close {
          amount
          unit
          os
          instance
          vcpu
          ram
          id_provider
        }
        closest {
          amount
          unit
          os
          instance
          vcpu
          ram
          id_provider
        }
      }
      awsJSON
      azure {
        close {
          amount
          unit
          os
          instance
          vcpu
          ram
          id_provider
        }
        closest {
          amount
          unit
          os
          instance
          vcpu
          ram
          id_provider
        }
      }
      azureJSON
      gcp {
        close {
          amount
          unit
          os
          instance
          vcpu
          ram
          id_provider
        }
        closest {
          amount
          unit
          os
          instance
          vcpu
          ram
          id_provider
        }
      }
      gcpJSON
    }
  }
`;

export const GET_OS_LIST = gql`
  query GetOSList {
    getOSList
  }
`;
