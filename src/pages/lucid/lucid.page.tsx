import React, { useCallback, useEffect, useMemo, useState } from "react";
import Draggable from "react-draggable";
import { useNavigate } from "react-router-dom";
import Sidebar from "components/layouts/main-layout/SideBar";
import pricingReportIcon from "../../assets/images/landingImage.png";
type Props = {
  itemsPerPage?: number;
};

const LucidPage: React.FC<Props> = ({ itemsPerPage = 10 }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const state = {
    firstTeam: {
      name: "Liverpool FC",
      image:
        "https://upload.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/1200px-FC_Barcelona_%28crest%29.svg.png",
    },

    secondTeam: {
      name: "FANEBI.COM",
      image:
        "https://upload.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/1200px-Real_Madrid_CF.svg.png",
    },

    players: [
      { id: 1, name: "", image: null },
      { id: 2, name: "", image: null },
      { id: 3, name: "", image: null },
      { id: 4, name: "", image: null },
      { id: 5, name: "", image: null },
      { id: 6, name: "", image: null },
      { id: 7, name: "", image: null },
      { id: 8, name: "", image: null },
      { id: 9, name: "", image: null },
      { id: 10, name: "", image: null },
      { id: 11, name: "", image: null },
    ],

    gameTime: "2018-08-09 22:53",
    toEditTeam: null,
    toEditPlayer: null,
  };

  const generatePlayers = (players:any) => {
		return players.map((val:any, idx:any) => {
			// let background = {
			// 	background: `url("https://image.ibb.co/jtB7u9/Rounded_Rectangle_1_copy_8_1.png") center center no-repeat, rgb(195, 195, 195)`
			// };
			// if (val.image) {
			// 	background = {
			// 		background: `url("${val.image}") center center no-repeat, rgb(195, 195, 195)`,
			// 		backgroundSize: "contain"
			// 	};
			// }
			let image = val.image ? (
				<img alt={val.name} className="player-image" src={val.image} />
			) : (
				<img
					alt={val.name}
					className="player-image"
					src={pricingReportIcon}
					style={{ width: "60px", height: "60px", border: "1px solid #000000", margin: "10px",  backgroundColor: "#ffffff" }}
				/>
			);

			return (
				<Draggable
					key={val.id}
					axis="both"
					handle=".handle"
					defaultPosition={{ x: 0, y: 0 }}
					grid={[3, 3]}
				>
					<div
						className="player-cont handle"
						onContextMenu={e => {
							e.preventDefault();
						}}
					>
						{image}
						<span className="player-name">{val.name}</span>
					</div>
				</Draggable>
			);
		});
	};

  return (
    <>
      <div style={{ display: "flex", flexDirection: "row" }}>
        <div className="col-1">
          <Sidebar />
        </div>
        <div className="container-fluid p-3 col-11 edit-report-wrapper pt-4">
          <div className="container">
            <div className="left background-stadium" id="screenshotArea">
              <div className="title" style={{ display: "none" }}>
                <div className="time-row">
                  <div className="time-caps">
                    <div
                      className="time-text"
                                         >
                      {state.gameTime}
                    </div>
                  </div>
                </div>
                <div className="bar-row">
                  {/* <div className="firstTeamName">
                    {state.firstTeam.name}
                  </div>
                  <div className="secondTeamName">
                    {state.secondTeam.name}
                  </div> */}
                </div>
                
              </div>
              <div className="field background-lineup">
                <div className="field-borders">
                  {generatePlayers(state.players)}
                </div>
              </div>
            </div>

            
          </div>
        </div>
      </div>
    </>
  );
};

export default LucidPage;
